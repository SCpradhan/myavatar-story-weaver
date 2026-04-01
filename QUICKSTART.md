# Quick Start Guide - Story Weaver

**Total Time: 5 minutes** ⏱️

## For Complete Beginners

Don't worry if you're new to coding! Just follow these steps exactly.

### What You Need

1. **Node.js** - Download from [nodejs.org](https://nodejs.org/) (choose the LTS version)
2. **A text editor** - Use Notepad (Windows), TextEdit (Mac), or download [VS Code](https://code.visualstudio.com/)
3. **A terminal/command prompt** - Already on your computer!

---

## Step-by-Step Instructions

### 1️⃣ Open Terminal/Command Prompt

**Windows:**
- Press `Windows Key + R`
- Type `cmd` and press Enter

**Mac:**
- Press `Command + Space`
- Type `terminal` and press Enter

**Linux:**
- Press `Ctrl + Alt + T`

### 2️⃣ Navigate to the Project Folder

```bash
# If you downloaded the project to your Desktop:
cd Desktop/myavatar-story-weaver

# If it's in Downloads:
cd Downloads/myavatar-story-weaver
```

### 3️⃣ Install Dependencies

Copy and paste this command, then press Enter:

```bash
npm install
```

Wait for it to finish (might take 1-2 minutes). You'll see lots of text scrolling - that's normal!

### 4️⃣ Get Your Free API Key

1. Open your web browser
2. Go to: **https://console.groq.com/keys**
3. Click "Sign Up" (it's free, no credit card needed)
4. After signing in, click "Create API Key"
5. Click "Copy" to copy your key (it looks like: `gsk_abc123...`)

### 5️⃣ Create Your .env File

**Option A - Using Command Line:**

```bash
# Copy the example file
cp .env.example .env
```

**Option B - Manual Method:**

1. Open the project folder in your file explorer
2. Find the file named `.env.example`
3. Copy it and rename the copy to `.env` (just `.env`, no `.txt` at the end)

### 6️⃣ Add Your API Key

1. Open the `.env` file in your text editor
2. You'll see: `VITE_GROQ_API_KEY=your_api_key_here`
3. Replace `your_api_key_here` with your actual key
4. Save the file

**Example:**
```
VITE_GROQ_API_KEY=gsk_abc123xyz789
```

### 7️⃣ Start the App

In your terminal, run:

```bash
npm run dev
```

You should see something like:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 8️⃣ Open in Browser

1. Open your web browser
2. Go to: **http://localhost:5173**
3. You should see the Story Weaver app! 🎉

---

## Your First Story

1. **Fill in the form:**
   - Title: `The Magic Library`
   - Genre: Select `Fantasy`
   - Initial Hook: `A librarian discovers books that write themselves`

2. **Click "Start the Story"**
   - Wait a few seconds
   - The AI will generate an opening paragraph

3. **Try the buttons:**
   - Click "Continue with AI" to add more to the story
   - Click "Give Me Choices" to see 3 different paths
   - Type your own sentence and click "Add"

---

## Common Issues

### ❌ "npm: command not found"
**Solution:** You need to install Node.js first
- Go to [nodejs.org](https://nodejs.org/)
- Download and install the LTS version
- Restart your terminal and try again

### ❌ "Please set VITE_GROQ_API_KEY"
**Solution:** Your .env file isn't set up correctly
- Make sure the file is named exactly `.env` (not `.env.txt`)
- Make sure you pasted your actual API key
- Restart the app: Press `Ctrl+C` in terminal, then run `npm run dev` again

### ❌ "Port 5173 is already in use"
**Solution:** Something else is using that port
- Close any other terminals running the app
- Or use a different port: `npm run dev -- --port 3000`
- Then go to `http://localhost:3000` instead

### ❌ "Rate limit reached"
**Solution:** You're making requests too fast
- Wait 30 seconds (the app shows a countdown)
- The free tier has limits on how many requests you can make

---

## Stopping the App

When you're done:
1. Go to your terminal
2. Press `Ctrl + C` (Windows/Linux) or `Command + C` (Mac)
3. The app will stop

To start it again later:
1. Open terminal
2. Navigate to the project folder: `cd path/to/myavatar-story-weaver`
3. Run: `npm run dev`

---

## Need More Help?

- Check the main `README.md` file for detailed documentation
- Review `IMPLEMENTATION_NOTES.md` for technical details
- Make sure you followed each step exactly as written

**Happy Storytelling! 📖✨**
