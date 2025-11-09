# راهنمای کامل نصب و دیپلوی 2048 Leaderboard

این راهنما شامل تمام مراحل نصب Solana CLI، Anchor Framework و دیپلوی برنامه بر روی CARV Testnet است.

---

## مرحله 1️⃣: نصب Solana CLI

### برای Linux / macOS / WSL:

```bash
sh -c "$(curl -sSfL https://release.solana.com/v1.18.18/install)"
```

### پس از نصب، به PATH اضافه کنید:

```bash
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
```

این خط را به فایل `~/.bashrc` یا `~/.zshrc` اضافه کنید تا دائمی شود:

```bash
echo 'export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### بررسی نصب:

```bash
solana --version
```

باید خروجی مشابه این را ببینید:
```
solana-cli 1.18.18
```

---

## مرحله 2️⃣: نصب Rust (پیش‌نیاز Anchor)

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

گزینه پیش‌فرض (1) را انتخاب کنید، سپس:

```bash
source "$HOME/.cargo/env"
```

### بررسی نصب:

```bash
rustc --version
cargo --version
```

---

## مرحله 3️⃣: نصب Anchor Framework

### نصب وابستگی‌های سیستمی:

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y pkg-config build-essential libudev-dev libssl-dev
```

**macOS:**
```bash
brew install pkg-config openssl
```

### نصب Anchor CLI:

```bash
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### بررسی نصب:

```bash
anchor --version
```

باید خروجی مشابه این را ببینید:
```
anchor-cli 0.29.0
```

---

## مرحله 4️⃣: ساخت کیف پول Solana

### ساخت کیف پول جدید:

```bash
solana-keygen new --outfile ~/.config/solana/id.json
```

⚠️ **مهم:** عبارت بازیابی (seed phrase) را در جای امن ذخیره کنید!

### مشاهده آدرس کیف پول:

```bash
solana-keygen pubkey ~/.config/solana/id.json
```

### تنظیم کیف پول پیش‌فرض:

```bash
solana config set --keypair ~/.config/solana/id.json
```

---

## مرحله 5️⃣: اتصال به CARV Testnet

```bash
solana config set --url https://rpc.testnet.carv.io/rpc
```

### بررسی اتصال:

```bash
solana config get
```

باید خروجی مشابه این را ببینید:
```
Config File: /home/user/.config/solana/cli/config.yml
RPC URL: https://rpc.testnet.carv.io/rpc
WebSocket URL: wss://rpc.testnet.carv.io/rpc (computed)
Keypair Path: /home/user/.config/solana/id.json
```

---

## مرحله 6️⃣: دریافت SOL رایگان برای تستنت

برای دیپلوی برنامه، به SOL تستی نیاز دارید:

```bash
solana airdrop 2
```

### بررسی موجودی:

```bash
solana balance
```

اگر airdrop کار نکرد، از فاسِت CARV استفاده کنید:
- https://carv.io/faucet (در صورت وجود)

---

## مرحله 7️⃣: بیلد برنامه Anchor

از دایرکتوری اصلی پروژه:

```bash
cd programs/leaderboard
anchor build
```

این فرآیند ممکن است چند دقیقه طول بکشد. در پایان باید پیام موفقیت ببینید.

---

## مرحله 8️⃣: دیپلوی برنامه بر روی CARV Testnet

```bash
anchor deploy --provider.cluster custom --url https://rpc.testnet.carv.io/rpc
```

پس از دیپلوی موفق، پیامی شبیه این خواهید دید:
```
Deploying workspace: https://rpc.testnet.carv.io/rpc
Upgrade authority: <YOUR_WALLET_ADDRESS>
Deploying program "leaderboard"...
Program Id: <PROGRAM_ID>

Deploy success
```

---

## مرحله 9️⃣: دریافت Program ID

```bash
solana-keygen pubkey target/deploy/leaderboard-keypair.json
```

این دستور Program ID را نمایش می‌دهد. آن را کپی کنید (مثال: `7xK3V...abc123`)

---

## مرحله 🔟: به‌روزرسانی Program ID در کد

Program ID دریافت شده را در این فایل‌ها جایگزین `11111111111111111111111111111111` کنید:

### 1. فایل: `programs/leaderboard/src/lib.rs`

خط 3 را ویرایش کنید:
```rust
declare_id!("YOUR_PROGRAM_ID_HERE");
```

### 2. فایل: `src/components/Leaderboard.tsx`

خط 14 را ویرایش کنید:
```typescript
const PROGRAM_ID = new PublicKey('YOUR_PROGRAM_ID_HERE');
```

### 3. فایل: `src/components/GameBoard.tsx`

خط مربوط به PROGRAM_ID را پیدا کرده و ویرایش کنید:
```typescript
const PROGRAM_ID = new PublicKey('YOUR_PROGRAM_ID_HERE');
```

---

## مرحله 1️⃣1️⃣: بیلد و دیپلوی مجدد (اختیاری اما توصیه می‌شود)

پس از به‌روزرسانی `declare_id!` در کد راست:

```bash
cd programs/leaderboard
anchor build
anchor upgrade target/deploy/leaderboard.so --program-id <YOUR_PROGRAM_ID>
```

یا دیپلوی کامل:

```bash
anchor deploy --provider.cluster custom --url https://rpc.testnet.carv.io/rpc
```

---

## ✅ تست برنامه

### 1. مشاهده اطلاعات برنامه:

```bash
solana program show <YOUR_PROGRAM_ID> --url https://rpc.testnet.carv.io/rpc
```

### 2. مشاهده لاگ‌های برنامه:

```bash
solana logs <YOUR_PROGRAM_ID> --url https://rpc.testnet.carv.io/rpc
```

### 3. تست از رابط کاربری:

1. کیف پول Backpack خود را به برنامه وصل کنید
2. یک بازی 2048 شروع کنید
3. وقتی بازی تمام شد، امتیاز خودکار به بلاکچین ارسال می‌شود
4. لیدربورد باید امتیاز شما را نمایش دهد

---

## 🔧 عیب‌یابی

### خطا: "insufficient funds"
- با `solana airdrop 2` مجدداً SOL دریافت کنید
- موجودی خود را با `solana balance` بررسی کنید

### خطا: "program already deployed"
- از `anchor upgrade` به جای `anchor deploy` استفاده کنید

### خطا: Connection timeout
- اتصال اینترنت خود را بررسی کنید
- URL RPC را تأیید کنید: `https://rpc.testnet.carv.io/rpc`

### لیدربورد خالی است
- Program ID را در هر 3 فایل بررسی کنید
- کنسول مرورگر را برای خطاها چک کنید (F12)
- لاگ‌های برنامه Solana را مشاهده کنید

---

## 📚 منابع مفید

- [مستندات Solana](https://docs.solana.com/)
- [مستندات Anchor](https://www.anchor-lang.com/)
- [CARV Network](https://carv.io/)
- [Backpack Wallet](https://www.backpack.app/)

---

## 🎮 مراحل بعدی

پس از دیپلوی موفق:
- ✅ لیدربورد فعال و به بلاکچین متصل است
- ✅ امتیازات به صورت خودکار ثبت می‌شوند
- ✅ داده‌ها به صورت دائم در بلاکچین ذخیره می‌شوند

حالا می‌توانید:
- دوستان خود را دعوت کنید تا بازی کنند
- در لیدربورد رقابت کنید
- ویژگی‌های جدید اضافه کنید (توکن‌های پاداش، NFT بج‌ها، و...)

---

**موفق باشید! 🚀**