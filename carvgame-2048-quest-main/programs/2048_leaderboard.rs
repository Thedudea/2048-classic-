use anchor_lang::prelude::*;

declare_id!("11111111111111111111111111111111");

#[program]
pub mod leaderboard {
    use super::*;

    /// Submit a score to the leaderboard - only accepts if higher than current
    pub fn submit_score(ctx: Context<SubmitScore>, score: u32) -> Result<()> {
        let entry = &mut ctx.accounts.leaderboard_entry;
        
        // Only update if new score is higher
        require!(score > entry.score, LeaderboardError::ScoreNotHigher);
        
        entry.player = ctx.accounts.player.key();
        entry.score = score;
        entry.timestamp = Clock::get()?.unix_timestamp;
        
        msg!("Score submitted: {} for player {}", score, ctx.accounts.player.key());
        Ok(())
    }

    /// Initialize global leaderboard state (optional - for tracking stats)
    pub fn initialize_global(ctx: Context<InitializeGlobal>) -> Result<()> {
        let global = &mut ctx.accounts.global_state;
        global.total_players = 0;
        global.highest_score = 0;
        global.authority = ctx.accounts.authority.key();
        Ok(())
    }
}

#[derive(Accounts)]
pub struct SubmitScore<'info> {
    #[account(
        init_if_needed,
        payer = player,
        space = 8 + LeaderboardEntry::SIZE,
        seeds = [b"leaderboard", player.key().as_ref()],
        bump
    )]
    pub leaderboard_entry: Account<'info, LeaderboardEntry>,
    
    #[account(mut)]
    pub player: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct InitializeGlobal<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + GlobalState::SIZE,
        seeds = [b"global"],
        bump
    )]
    pub global_state: Account<'info, GlobalState>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[account]
pub struct LeaderboardEntry {
    pub player: Pubkey,    // 32 bytes
    pub score: u32,        // 4 bytes
    pub timestamp: i64,    // 8 bytes
}

impl LeaderboardEntry {
    pub const SIZE: usize = 32 + 4 + 8;
}

#[account]
pub struct GlobalState {
    pub authority: Pubkey,      // 32 bytes
    pub total_players: u64,     // 8 bytes
    pub highest_score: u32,     // 4 bytes
}

impl GlobalState {
    pub const SIZE: usize = 32 + 8 + 4;
}

#[error_code]
pub enum LeaderboardError {
    #[msg("New score must be higher than current score")]
    ScoreNotHigher,
}
