# YouTube upload pack: title, description, tags, thumbnail

Everything here is ready to copy and paste.

| File | Use it for |
|---|---|
| `thumbnail.png` (1280×720, under 2 MB) | Thumbnail, main version |
| `thumbnail_b.png` | Second thumbnail for YouTube's **Test & Compare** (A/B test) |
| `Zack-D-Style-Shorts-with-Claude_All-Prompts.pdf` | The free prompt pack. The description links to it |
| `tutorial_captions_en.srt` | Upload under **Subtitles → English → Upload file → With timing**. YouTube indexes caption text, so this helps search |

---

## 1. Title (pick one)

**Recommended (67 characters):**
```
I Made a Zack D. Films Style Short With Claude (Every Prompt Shown)
```

Alternatives:
- `How to Make Zack D. Style 3D Shorts With Claude + Blender (Free)` (64 characters, the most direct match for what people search)
- `Claude Animated This 3D Short. I Have Zero 3D Skills.` (curiosity title, no channel name)
- `I Let Claude Make a 3D Animated Short (Every Mistake Included)`

Why these titles work: the top results for this search all use **"Zack D" + "Claude" + "3D Shorts"**, and those are the words people type. Our extra angle, the thing competitors don't offer, is *every prompt + every mistake + free*. Using his name to describe the style is how every tutorial in this niche is titled. Never use his name or likeness on the **Short** itself.

---

## 2. Description (paste as-is, then replace the link)

The first two lines show in search results and above "...more", so they carry the main keywords and the free download.

```
I made a Zack D. Films–style 3D animated Short with Claude + free Blender, with zero 3D experience. Every prompt, every setting and every mistake is in this video.

📄 FREE PDF with every prompt I used (no email, no sign-up): PDF_LINK

In this tutorial you'll learn how to make faceless 3D animated YouTube Shorts with AI: how to teach Claude the style without copying anyone, write and fact-check the script, turn it into a shot list, generate the AI voiceover, have Claude write the Blender Python code for every shot, fix the renders when they look wrong, add sound design, and edit it all in CapCut.

🛠 Tools
• Claude (free plan works to start): writing + all the Blender code
• Blender 5.3 (free): 3D rendering
• Higgsfield: AI voice, music, sound effects (~18 credits for the whole Short)
• CapCut: editing

⏱ Chapters
0:00 The microbe's bad day
0:42 Why these videos work
1:27 What you need
1:56 Step 1: Teach Claude the style
2:37 Step 2: Pick a topic
3:17 Step 3: Script + fact-check
4:27 Step 4: The shot list
5:08 Step 5: AI voice (and my first mistake)
6:23 Step 6: Building it in Blender
7:50 Step 7: Everything that went wrong
9:24 Step 8: Sound design
10:13 Step 9: Editing in CapCut
10:52 The finished Short
11:45 Wrap-up

❓ FAQ
Do I need to know Blender or coding? No. Claude writes the code; you open the file and press Run Script.
How long does it take? A few hours of prompting and about 3 hours of rendering on a normal computer.
Can I monetize this? Make your own topics, scripts and characters. Copy the style, never someone's videos.

If you make one, tag me. I genuinely want to see it.

Not affiliated with Zack D. Films. This video teaches the general style using an original story and characters.

#claudeai #blender3d #aianimation #youtubeshorts #3danimation
```

Replace `PDF_LINK` with one of these:
- **GitHub (free, permanent):** once this branch is merged into `main`, the direct download is
  `https://github.com/gaabriell0948-wq/free-website-tutorial/raw/main/zackd-tutorial/seo/Zack-D-Style-Shorts-with-Claude_All-Prompts.pdf`
  That URL shows your GitHub username. If you'd rather not show it, use the next option.
- **Google Drive:** upload the PDF, then Share → "Anyone with the link" → Viewer, and paste that link.

YouTube only puts the first three hashtags above the title, so the order matters.

---

## 3. Tags (paste into the Tags box, 431 of 500 characters)

```
zack d films, zack d films style, how to make zack d films videos, claude ai, claude ai tutorial, ai 3d animation, 3d animated shorts, blender tutorial, blender python, blender for beginners, ai animation tutorial, faceless youtube channel, youtube shorts ai, how to make 3d animation with ai, claude blender, ai voiceover, higgsfield, capcut tutorial, why honey never spoils, ai video tutorial, faceless shorts, 3d explainer video
```

Tags carry little weight now; title, description, captions and the thumbnail do the work. Still worth filling in for misspellings ("zack d film", "zackdfilms").

---

## 4. Pinned comment

```
📄 Every prompt from the video (free PDF): PDF_LINK
The fix that saved me the most time: when a render looks wrong, give Claude a screenshot + what you expected + what you actually see. What topic would you turn into a Short? 👇
```

The question at the end gets replies, and replies help the video get pushed.

---

## 5. Upload settings

- **Category:** Education
- **Language + caption language:** English. Upload `tutorial_captions_en.srt` (don't rely on auto captions)
- **Altered or synthetic content:** **Yes.** The narration is an AI voice and the animation is computer-made. YouTube asks you to disclose realistic AI voices, and it doesn't hurt reach.
- **Made for kids:** No
- **Shorts link:** upload the honey Short as its own Short first, then use **Related video** on the Short to point at this tutorial, and add the Short to the end screen.
- **End screen (last ~20 s, from 12:09):** Subscribe + "Best for viewer" video.
- **Cards:** at 10:52 (the finished Short), link to the Short.
- **Best time to post:** your audience's evening; check YouTube Studio → Analytics → Audience → "When your viewers are on YouTube" once you have data.

---

## 6. Thumbnail notes

- Main (`thumbnail.png`): the sad, shriveling microbe huge on one side, big text **"CLAUDE MADE THIS"**, and a small "0 3D SKILLS" tag. Emotion + a curiosity claim + a readable 3-word text, which is what works in this niche.
- B version (`thumbnail_b.png`): before/after: the broken first render next to the final, text **"TRY 1 vs FINAL"**. Use it as the Test & Compare challenger.
- Rule of thumb: 3 words or fewer and readable on a phone. No faces of other creators or their characters.

To edit the text: `python3 seo/make_thumbnail.py` (the text is at the top of the file).
