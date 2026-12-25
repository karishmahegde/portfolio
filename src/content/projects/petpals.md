---
title: "PetPals"
# One or more of: AI/ML, Full-stack, Research.
categories: ["Full-stack", "AI/ML"]
# **word** marks a key term, shown in semibold.
summary: "A **multi-shelter animal adoption platform** that connects shelters, adopters, vets, volunteers and donors, with **inter-shelter transfers**, a **universal pet health passport** and **AI-powered adopter matching**."
stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Zustand", "TanStack Query", "Node.js", "Express", "Prisma", "PostgreSQL", "PostGIS", "Supabase", "Stripe", "Groq", "Jest", "Vitest", "Cypress", "Docker", "Vercel", "Render"]
problem: "Animal shelters typically **operate in isolation**. Each branch manages intake, adoptions and medical records separately, with **no shared visibility** across locations, so **animals get overlooked**, **applications get lost**, and adopters face a different experience depending on which shelter they contact."
approach: "PetPals joins the shelters into **one network**, with a **shared animal catalog**, **capacity-aware transfers** between shelters, and a **health passport** that follows each animal from shelter to shelter. An **AI matcher** re-ranks rule-based scores with an LLM that explains each match. **Security is built in**: access tokens live only in memory, payments are recorded only once Stripe's webhook confirms them, and government IDs are shared only through short-lived signed URLs."
key_decisions: "The AI features work on **least privilege**: the LLM receives only quiz answers and non-identifying pet attributes, so **no PII reaches the model**. Adopters and staff hear about **the moments that matter** through **live app and email notifications**. With **RBAC**, each of the **six roles** gets its own dashboard with role-specific functionality."
outcome: "**Live on Vercel** (client) and **Render** (API), with a REST API documented in **Swagger**. **2,100+ automated tests**, and CI on every pull request that gates merges at **80% line and 70% branch coverage**. Merges to main **deploy both hosts automatically**, and the whole platform runs on **free tiers**."
links:
  live: "https://petpals-adopt.vercel.app"
  github: "https://github.com/karishmahegde/petpals"
image: "../../assets/work/petpals-catalog.png"
image_alt: "PetPals pet catalog: filters and two rows of adoptable pets"
draft: false
order: 1
---
