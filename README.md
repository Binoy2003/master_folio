# Binoy Sarker | Portfolio

**Live site: [binoy-sarker.vercel.app](https://binoy-sarker.vercel.app)**

Personal portfolio of **Binoy Sarker**, a Computer Science and Engineering undergraduate at United International University (UIU), Dhaka, and a features writer. It presents my projects, writing, experience, and research interests in **Artificial Intelligence, Machine Learning, and Data Science**.

## Features

- **Scroll-driven 3D research section.** A 3D point cloud changes shape as you scroll: a neural sphere for AI, a layered network for Machine Learning, and a moving data surface for Data Science.
- **Smooth scrolling and 3D motion.** Every section enters with its own 3D movement and cards sink back as they scroll away.
- **Soft glass hover.** Cards grow slightly, tilt, and catch a light that follows the mouse, with bolder titles. Touch screens get a light press response.
- **Working contact forms.** The contact form and the "Share Your Research Idea" form are both emailed straight to my Gmail inbox. Replying to the email replies to the visitor.
- **Responsive.** Laid out for desktop, tablet, iPhone, and Android.
- **Accessible.** Supports keyboard navigation, screen readers, and the "reduce motion" system setting.

## Research topics

| Area | Focus |
| --- | --- |
| **Artificial Intelligence** | Neural networks and deep learning foundations, natural language processing, explainable and responsible AI |
| **Machine Learning** | Supervised and unsupervised learning, feature engineering, model evaluation, applications in bioinformatics |
| **Data Science** | Exploratory data analysis, statistics and hypothesis testing, visualization and data storytelling |

## Tech stack

| Part | Technology |
| --- | --- |
| Pages | HTML, CSS, and JavaScript, with no framework and no build step |
| 3D graphics | Custom renderer on the Canvas API |
| Smooth scrolling | [Lenis](https://github.com/darkroomengineering/lenis) on desktop, native scrolling on touch devices |
| Email | Vercel Function with [Nodemailer](https://nodemailer.com) and Gmail |
| Hosting | [Vercel](https://vercel.com) |

## Project structure

```text
├── index.html          Page content
├── style.css           Layout, colors, and typography
├── animations.css      Styles for motion and the 3D section
├── script.js           Navigation, articles, dialogs, and forms
├── animations.js       Smooth scrolling, entrances, and 3D graphics
├── api/contact.js      Serverless function that sends the emails
├── assets/             Fonts, images, and resume
├── vendor/             Lenis (MIT License)
├── vercel.json         Hosting configuration
└── .env.example        Template for the email settings
```

## Deploy on Vercel

1. Sign in to [vercel.com](https://vercel.com) with GitHub, choose **Add New > Project**, and import this repository.
2. Keep **Framework Preset** on **Other**. Leave the build and output settings empty.
3. Add the environment variables described below.
4. Click **Deploy**. Every later push to `main` deploys automatically.

### Email settings

The forms need a Google App Password, which lets the site send mail without knowing the real Gmail password.

1. Turn on [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification) for the Gmail account.
2. Create an app password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) and copy the 16 characters.
3. In Vercel, open **Project > Settings > Environment Variables** and add:

| Name | Value | Required |
| --- | --- | --- |
| `GMAIL_USER` | Gmail address that sends and receives the messages | Yes |
| `GMAIL_APP_PASSWORD` | The 16-character app password | Yes |
| `CONTACT_TO` | A different inbox to deliver to | No |

4. **Redeploy** the project so the new values take effect, then send a test message from the site.

Never commit the app password to this repository. `.env` files are ignored by Git.

If a message cannot be sent, the visitor keeps their text and gets a link that opens it in their own email app. The reason for the failure appears in **Vercel > Project > Logs**.

## Run locally

Requires [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/Binoy2003/master_folio.git
cd master_folio
npm install
cp .env.example .env    # then fill in the values
npx vercel dev
```

To work on the design only, any static file server is enough, but the forms will not send.

## Performance

- Only `transform` and `opacity` are animated, and all continuous motion shares one animation loop.
- 3D graphics are drawn only while they are on screen, with fewer points on phones.
- If a device cannot keep up, detail is reduced automatically.

## Contact

- Email: [binoysarker2003@gmail.com](mailto:binoysarker2003@gmail.com)
- LinkedIn: [binoysarker2003](https://linkedin.com/in/binoysarker2003/)
- GitHub: [Binoy2003](https://github.com/Binoy2003)
