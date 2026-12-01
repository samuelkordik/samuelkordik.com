---
title: "A Golden Age Of Building"
description: "AI coding assistants have gotten good, making it easier than ever to build things"
pubDate: "2026-11-30"
tags: []
---
Marc Andreessen [wrote](https://a16z.com/why-software-is-eating-the-world/), way back in 2011, that, "software is eating the world.". Today, AI is eating software. Being able to code has always felt like a hidden superpower to me—with code, I was able to make things, to make computers do my bidding, to accomplish things that seem impossible to my non-tech-savvy peers, and to dramatically improve my personal productivity. But coding software takes time. Designing and building really good software took me a lot of time, and for a lot of projects, I had to weigh the time it took to build a tool against the potential time that tool would save me. 

AI has changed that.

## A Year of Tremendous Growth

A year ago, I felt like AI was a huge asset, helping me write code much faster (thanks to tools like Copilot in my IDE) and help me debug problems faster. But, at least for me, I didn't feel like it wrote *great* code and it utterly failed at tasks beyond improving a single function. 

Then Claude Code came along, and the models had gotten much better. In February, I remember making the observation that they had gone from being a better version of Stack Overflow[^1] to being functionally like a pretty good intern. It still needed hand-holding and very clear, detailed instructions, but it could produce some good work. By June (when Fable was released), Claude Code and Opus 4.8 seemed to deliver a huge jump in capabilities. I felt like it was akin to a junior developer, able to write larger amounts of code with minimal hand-holding and decent code quality. I still felt like I had to review 100% of the code produced, and I often felt that while it wrote code that worked, Opus 4.8 wasn't delivering elegant code. Still, I was really impressed that I could outline a project, get it rolling, sit down on the couch and start a movie, check in on my phone and answer questions or give feedback, and several hours later have a ton of work done that actually worked pretty well. This wasn't *just* the models getting better. Some of this perceived capability leap was also the result of me learning to use them better—I spent time learning how to use Claude Code well, built some custom skills, set up my agent workspace better, and learned how to harness sub agents effectively.

Then came Opus 5.5, this fall. Opus 5.5 truly delivered another huge leap in capabilities. Sonnet 5.5 is really good too. Fable is, of course, mind blowing, but also a bit slower and way more expensive[^2], so I've rarely used the Fable models. With Opus 5.5 (and with the different skills and my setup), I give general directions and watch as it goes, creates detailed plans, and then goes and builds things. The code it write, in my experience, has been really good. It's gotten really good at understanding my intent and working collaboratively. And it's finally developed some decent design taste.

## Turning Ideas into Reality

Building things is, in my mind, fundamentally the act of bringing what I imagine into the real world. It's an act of creation, starting with a vision for what something could look like and how it could work, then forming that raw idea into something tangible. The limiting factor has always been some combination of how much time I can devote to it, what tools I have available, and how skilled I am (or usually am not) with those tools. 

AI-assisted coding has transcended so many of those limits, enabling me to go from idea to reality faster than ever before. I feel this nearly limitless power—like if I can dream of something software-related, I can turn it into reality. The only real limit now is how much time I'm willing to spend and how many tokens/usage limits I have. Time is still a factor, but now, instead of me spending hours upon hours coding something, my AI agents are compressing days of work into a few hours and I'm reviewing results, giving feedback, and guiding the work towards something finished.

Perhaps the most transformative thing for me with this new found power has been the ability to build better tools for my building. I've got a whole custom web app software stack running on my home server to keep track of my projects, ideas, home network devices, and files. At any point, if I want something to work a little differently, its just a few prompts away. This post is published through GitHub pages using a static site generator[^3], but I'm writing it using a custom blog management/editing tool that's hosted on my own home server and served through the same custom tool. I could write posts as bare markdown files and let Astro build them, but it also was really easy to have Claude build me a custom tool to make writing easier.

## A New Golden Age for Building

AI has now progressed to the point where it can build complex apps and software with minimal coding or technically-detailed work involved. I still think it probably requires some technical knowledge. At least having the technical knowledge and experience has been helpful—I know what questions to ask, how to communicate what I'm looking for, and what details are important to me from a usability and a security standpoint. But now I'm able to work as a product manager of sorts, providing direction and a vision, then steering the agents to produce the results I'm looking for.

This is transformative.

We're now in an era where almost anyone can imagine almost anything and turn that into a reality. Someone with relatively minimal technical expertise can build out custom software tools to solve their own problems. Anyone can dream of something cool then turn it into reality.

I think we're just beginning to see the impact of this on the software industry. We've already seen dozens of popular apps being cloned or copied using AI tools. There's lots of stories of people using these tools to rewrite the interfaces on their TVs or car stereos, replacing bloated, slow, and ad-riddled nightmares with clean, fast user interfaces. There is still room for great software, and the AI tools haven't gotten to the point where they can quickly or easily replicate all of the features of something like Photoshop or DaVinci Resolve. But, I think this era will see a huge shift in the economics of software companies in two key areas: First, people are going to be a lot less tolerant of terrible software. For too long, companies have gotten away with delivering bad user experiences because there's not been better alternatives. Now, almost anyone can work with AI to create a better alternative. Secondly, I think we will see more and more people building custom solutions for their unique problems. That's something I'm really excited about.

## What Comes Next?

AI is progressing so rapidly right now that I'm hesitant to imagine what comes next. I do know that this current (new) era is probably going to come to an end before long and transform into an entirely new and different thing. I don't entirely know what that looks like. 

However, I do think I've had a glimmer of an idea of what the future we're headed to looks like. 

Think about a science fiction show, something like *The Expanse*[^4]. The characters often have advanced user interfaces, where they can just say something like "Bring up this viewer" or "make this wider" and the interface adapts on the fly.

https://youtu.be/wgjapF-dAqg?t=16&si=dsdFbuyUi1o8gjDd From 0:16 to 3:43.

These systems are often voice-activated (because that makes for better TV), and that's a topic I'll come back to another time, but the cool thing is—the whole user interface seems incredibly malleable. Things can be changed and moved around in endlessly customizable ways using simple commands in plain English.

On the one hand, this is science fiction. It makes for compelling storytelling, and its convenient to have the displays be immediately adjustable by the characters. 

On the other hand, I think that's the world we're headed to. Right now, I can tweak the tools I'm using, the tools I've built with Claude, using simple commands in plain English. I can move things around, add features, change how something looks or functions, customize anything and everything. It's not instant, but it is still many orders of magnitude faster than I could have a year ago. 

Extrapolate out the rate of AI progress and the ever-increasing capabilities of locally-run, on-device AI models, and it is not hard to imagine a world where any aspect of your software can be adapted or adjusted in near realtime. And that's exciting.




[^1] For the non-coders, Stack Overflow is a popular Q&A website that was/is an invaluable resource for solving problems when coding.
[^2] I'm using the Claude Pro plan, so instead of API costs, I see the cost of different models in how quickly they burn through my usage limits. Since I'm frequently hitting the 5-hour session usage limits and often getting close to the weekly limits, I've become acutely aware of which models cost more and when to use different models.
[^3] This isn't the first time I've run this site off a static site generator. I started out using Wordpress, eons ago, because I was pretty familiar with Wordpress and writing plugins and other work as a side hustle at the time. At some point, I transitioned to Jekyl, and then about 3-4 years ago I redesigned it using Wordpress again. I've now made the switch back to a static site generator using Astro, because I didn't want the maintenance overhead that Wordpress brings and static sites are just faster.
[^4] *The Expanse* is easily my favorite science fiction show ever and possibly the best one ever made. It's a royal shame it was cancelled early, and I'm holding out hope that somehow the series could still be finished out somehow.