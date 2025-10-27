# CodeJitsu

*My personal coding playground that somehow became a full-stack project*

So I got tired of paying for LeetCode and decided to build my own version. What started as "just a simple code editor" somehow turned into this monstrosity. It's probably over-engineered, but hey, now I have something to put on my GitHub.

## What this thing actually does

- Lets me upload coding problems via JSON files (because I'm too lazy to type them in)
- Has a code editor that works most of the time
- Runs Python in the browser (which is as sketchy as it sounds)
- Includes an "AI assistant" that's really just a 2GB model chugging along in my browser
- Tracks my progress so I can feel bad about skipping days
- Generates revision notes that I'll probably never read

## The tech stack I somehow ended up with

- **Next.js** - because React alone wasn't complicated enough
- **SQLite** - it's just a file, but now it has an ORM
- **Transformers.js** - so I can run AI models directly in the browser (RIP my RAM)
- **Pyodide** - Python in the browser, because why not?
- **Tailwind** - I still don't know all the class names but it looks decent

## Current status

It mostly works on my machine. The AI takes forever to load the first time, but after that it's... still pretty slow. But it's free, which is the important part. The code execution is janky but functional - don't try to run anything too complex or your browser might give up.

I'm the only user, which is good because the auth system is "you're already logged in as me."

## Why I built this

Honestly? I was bored, wanted to learn some new tech, and got carried away. Now I have a custom coding platform that exactly matches how I like to practice. Plus it was a good excuse to play with WebAssembly and in-browser AI.

If you stumble upon this repo, feel free to look around but don't judge too hard - this is my sandbox.