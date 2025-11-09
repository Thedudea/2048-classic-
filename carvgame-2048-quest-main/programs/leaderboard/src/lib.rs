use anchor_lang::prelude::*;

declare_id!("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263");

#[program]
pub mod leaderboard {
    use super::*;

    pub fn submit_score(ctx: Context<SubmitScore>, score: u32) -> Result<()> {
        let entry = &mut ctx.accounts.leaderboard_entry;
        
        // Only update if new score is higher
        require!(score > entry.score, LeaderboardError::ScoreNotHigher);
        
        entry.player = ctx.accounts.player.key();
        entry.score = score;
        entry.timestamp = Clock::get()?.unix_timestamp;
        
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

#[account]
pub struct LeaderboardEntry {
    pub player: Pubkey,    // 32 bytes
    pub score: u32,        // 4 bytes
    pub timestamp: i64,    // 8 bytes
}

impl LeaderboardEntry {
    pub const SIZE: usize = 32 + 4 + 8;
}

#[error_code]
pub enum LeaderboardError {
    #[msg("New score must be higher than current score")]
    ScoreNotHigher,
}
