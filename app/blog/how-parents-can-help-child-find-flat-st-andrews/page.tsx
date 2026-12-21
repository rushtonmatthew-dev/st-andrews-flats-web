/* BLOG_META {"title": "How to Help Your Child Find a Flat in St Andrews: A Parent's Step-by-Step Guide", "audience": "parents of prospective students", "angle": "practical how-to guide", "date": "2026-12-21", "cover_image": ""} */
import type { Metadata } from 'next'
import BlogPost from '@/components/BlogPost'

export const metadata: Metadata = {
  title: 'How to Help Your Child Find a Flat in St Andrews: A Parent\'s Step-by-Step Guide | StAndrewsFlats.uk',
  description: 'A practical parent\'s guide to St Andrews student housing: the timeline, the budget, the scams to avoid, and how to help your child without taking over.',
  alternates: { canonical: 'https://www.standrewsflats.uk/blog/how-parents-can-help-child-find-flat-st-andrews' },
  openGraph: {
    title: 'How to Help Your Child Find a Flat in St Andrews: A Parent\'s Step-by-Step Guide',
    description: 'A practical parent\'s guide to St Andrews student housing: the timeline, the budget, the scams to avoid, and how to help your child without taking over.',
    url: 'https://www.standrewsflats.uk/blog/how-parents-can-help-child-find-flat-st-andrews',
    siteName: 'StAndrewsFlats.uk',
    type: 'article',
    publishedTime: '2026-12-21',
  },
}

const body = `If your child is heading into second year at St Andrews, there is a deadline you may not know about yet. The university guarantees accommodation to first-year undergraduates, but returning students get **no guarantee**. They either win a place in the February ballot or find a flat on the private market, in a town where roughly 6,000 or more students compete for private housing.

This is a practical guide for parents who want to help their child find a flat in St Andrews: what to do, in what order, and where your involvement helps most. Students do best when they run the search themselves and a parent works as the backstop.

## Step 1: Understand why the St Andrews market is different

St Andrews has about 10,500 students in a town of roughly 20,000 people, so students make up close to 58% of the population. The university owns around 4,100 bed spaces, which leaves a large group of students depending on private lets.

Two further facts shape everything else:

- **HMO cap.** Fife Council has a zero-growth policy on House in Multiple Occupation licences, so the supply of shared student flats cannot simply expand to meet demand.
- **Short-term lets.** About 1,000 licensed short-term lets compete for the same housing stock, and some landlords prefer them because they are more profitable.

None of this means your child will end up without a home. It does mean that being early and organised matters more here than in most UK university towns.

## Step 2: Learn the timeline before your child does

The letting cycle in St Andrews runs far earlier than most families expect. Students arriving in October are advised to form their flatmate groups almost immediately. Letting agents typically release their property lists in **late January or early February**, and flats are effectively first come, first served.

Students describe release day as a military operation: they gather before 9am, split up the viewings, race between properties and hurry back to the agent's office to submit applications. There is usually no notification when a property has already gone.

**What you can do:** in the autumn, ask your child whether their flat group is settled. A group of friends who have agreed who is in and who is out by Christmas is in a far stronger position than five people deciding in the first week of February.

## Step 3: Set a realistic budget together

Rents are high, and it is better to talk about the numbers early. Based on crowdsourced rent data, shared-flat rents per student per month look roughly like this:

- **£400 to £600** on the outskirts
- **Around £700** in mid-range areas
- **£900 or more** in prime central locations

Studios and one-bedroom flats commonly run from £600 to over £1,000 a month. Across a nine-month academic year, a private room at £600 to £900 a month comes to £5,400 to £8,100. For comparison, the cheapest university hall costs £6,246 a year and the most expensive catered en-suite is £12,976.

**What you can do:** agree who pays what before the search starts. Decide your child's ceiling per month, whether you are contributing, and whether you will act as guarantor. The university's direct leasing scheme manages some private properties and acts as guarantor, which can be useful if a guarantor is a sticking point.

## Step 4: Know which routes to a flat exist

Your child has several routes, and it helps to know all of them:

1. **The university ballot.** University-managed houses are allocated by random ballot, which students describe as "purely down to luck". It is worth entering, but not worth relying on.
2. **Letting agents.** The university lists seven agents, including Lawson & Thompson, DJ Alexander, Bradburne & Co, Delmor, Inchdairnie Properties, Rollos and Alba.
3. **Studentpad.** This is the university's official platform for private accommodation search.
4. **Purpose-built student accommodation.** Developments such as SPACE St Andrews, Ayton House and East Shore offer studios and shared apartments.

Students often apply to **15 or more properties** before one comes through, so a few rejections are normal and do not mean something is wrong.

## Step 5: Protect your child from scams

Rental fraud targets exactly this kind of desperate, time-pressured market. Three St Andrews students have lost a combined £12,000 to accommodation scams, and Police Scotland has confirmed reports of fraudsters posing as owners and collecting deposits on flats they do not own.

Pass on three rules:

- **Never pay a deposit before viewing** the property, in person or through a verified agent.
- **Be wary of unofficial Facebook groups**, which students themselves call "sketchy". Use agents and the official channels in Step 4 wherever possible.
- **Never pay in cash** to a private individual you have not verified, however urgent they make it sound.

## Step 6: Have the lease checked before anyone signs

The most common mistake is signing in a hurry on release day. A lease commits several people to rent and bills for a full year, often with joint liability, so a short pause is worth it.

The Students' Association offers a **lease-checking service**, and it works with the Marks Out Of Tenancy platform, where students review their landlords. Encourage your child to use both. Check the following in particular:

- The rent, the deposit, and which deposit protection scheme will hold it
- Who is responsible if one flatmate leaves
- The length of the tenancy and the notice requirements
- Whether the property has the HMO licence it needs if three or more unrelated people will live there

## Step 7: Know when to step in and when to step back

Parents can help most by doing what is hard for a student to do alone:

- **Read the paperwork** your child sends you, then tell them what you spotted.
- **Act as guarantor** quickly if one is requested, since delays can lose a flat.
- **Be the calm voice** when the search drags on. Families who watched the 2022 shortage describe it as one of the most stressful periods of the year, and an anxious parent adds to that pressure.

What tends not to help is running the search yourself. Agents deal with students, flatmates need to agree among themselves, and your child will be the one living there.

## The bottom line

The St Andrews private market rewards early, organised groups and punishes last-minute decisions. If you help your child settle on a flatmate group in the autumn, set a budget together, learn the agents' release dates and have every lease checked before signing, you will have covered nearly everything that goes wrong.

Want to hear about new properties the moment they appear? **Set up free alerts at [StAndrewsFlats.uk](https://www.standrewsflats.uk)** and give your child a head start before release day.`

export default function Page() {
  return (
    <BlogPost
      slug="how-parents-can-help-child-find-flat-st-andrews"
      title="How to Help Your Child Find a Flat in St Andrews: A Parent's Step-by-Step Guide"
      date="2026-12-21"
      body={body}
    />
  )
}
