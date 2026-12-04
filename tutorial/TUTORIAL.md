# How to build a website with Claude (step by step)

▶️ **Watch the video:** [`build-a-website-with-claude.mp4`](build-a-website-with-claude.mp4) (about 5½ minutes, with voiceover and subtitles)

This is the written version of the video. It takes you from a blank page to a live website. You don't need to know how to code.

---

## What you need

- A computer with a web browser (Chrome, Safari, Edge or Firefox)
- A free Claude account at [claude.ai](https://claude.ai)
- A plain text editor: **Notepad** (Windows) or **TextEdit** (Mac)

## The 7 steps

### 1. Open Claude
1. Open your browser, click the address bar, type `claude.ai` and press **Enter**.
2. If you don't have an account, sign up with your email address or your Google account.
3. Once you're signed in, you'll see a chat box. That's where you talk to Claude.

### 2. Plan your site
Write down four things before you type anything:
1. **Purpose**: what is the site for? (for example, a portfolio for a freelance designer)
2. **Sections**: header, about, services, past work, contact form…
3. **Style**: for example dark, elegant, modern, with a warm orange accent
4. **Content**: your real name, a short bio, your email, a list of projects

### 3. Write your prompt
Click the chat box and describe your site using your plan. Be specific. Here's the prompt used in the video:

```text
Build me a one-page portfolio website for Adrian Vale, an independent designer and developer based in Lisbon.

Sections: navigation header, hero, about, services, selected work and a contact form.

Style: dark, elegant and modern, with a warm orange accent and large serif headings.

It must look great on phones too.

Put everything (HTML, CSS and JavaScript) in one single index.html file.
```

> 💡 Asking for **one single `index.html` file** makes saving and publishing much easier.

Press **Enter** or click the send button.

### 4. Let Claude build it
Claude writes the code, and a **preview** of your website appears next to the chat. Scroll through it, click the buttons, and note anything you want to change.

### 5. Improve it
Tell Claude what to change, in plain English. For example:

```text
Make the headline much bigger, add a list of my selected work on the right, and make sure it looks great on phones.
```

Tips:
- Ask for 1–2 changes at a time.
- Describe exactly what you see ("the button overlaps the text on my phone").
- You can attach a screenshot to show the problem.

### 6. Save it on your computer
1. Click the **Copy** button on the code (or **Download** if you see that option).
2. Create a new folder on your desktop called `my-website`.
3. Open your text editor, paste the code and save it **inside that folder** as `index.html`.
   - **Windows / Notepad:** set "Save as type" to **All files**.
   - **Mac / TextEdit:** first choose **Format → Make Plain Text** (⇧⌘T), otherwise the file won't work.
4. Double-click `index.html`. Your website opens in your browser.

### 7. Put it online for free

**Option A: Netlify Drop (easiest)**
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag your `my-website` folder onto the page.
3. A few seconds later you get a live link like `https://something-random.netlify.app`.
4. Create a free account so the site stays online. You can rename it in **Site settings**.

**Option B: GitHub Pages**
1. On GitHub, create a new **public** repository (for example `my-website`).
2. Click **Add file → Upload files**, drop in `index.html` and click **Commit changes**.
3. Open **Settings → Pages**. Under **Source**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. After a minute or two your site is live at `https://your-username.github.io/my-website/`.

---

## Bonus: Claude Code for bigger projects
[Claude Code](https://claude.com/claude-code) runs in your terminal and creates the files directly in your project folder. Open a terminal in your folder, type `claude`, and describe the site you want. The example website in this repository was built this way.
*Note: Claude Code needs a paid Claude plan. Everything else in this guide works with a free account.*

## Final tips
- Replace all placeholder text and images with your own.
- Open your live link on your phone to check how it looks.
- Never put passwords or private information on your website.
