# Admin guide

Written for: editors and admins who write and publish content.

Sign in at `/admin/login` with your email and password. Your session lasts for the configured time (one day by default). If it expires while you are editing, the admin sends you to the sign-in page; sign in again and save your work. If you try to leave a page with unsaved changes, the browser asks you to confirm.

## Roles

- **Editor**: writes and publishes blogs and projects, uploads media, manages categories and tags.
- **Admin**: everything an editor can do, plus deleting content, media, categories and tags, managing services, users, settings and viewing the activity log.

Editors do not see delete buttons, and the Users, Services, Settings and Activity pages are hidden from them. If an editor opens one of those pages directly, it shows "You do not have access to this page". The server refuses those requests too.

## Blogs

- **New blog** (Blogs → New blog). Enter a title (at least 3 characters). The slug is generated from the title if you leave it empty.
- **Save draft** keeps the post private. **Publish** makes it live. Set a **Publish date** in the future to schedule it.
- **A live post stays live when you edit it.** Its button says **Update**, and **Save draft** is hidden. Saving an edit never takes a post off the site.
- **Move to draft** takes a live post off the public website. It asks first, and the dialog explains that the post disappears from listings and its own page. Cancel keeps it live.
- The **Status** shown on the form is read-only. Change status with Publish or Move to draft.
- Bulk **Unpublish** and **Archive** on the list page ask for confirmation, and they remove published items from the site the same way. Archive needs publish permission (editors have it).
- **Author** is in the side panel. New posts default to you. Admins can pick any active user. Editors can only pick themselves.
- **Featured image**, **Category** and **Tags** are in the side panel. **Social share image** is under Search & social. Tags are created on the Tags page.
- **Search & social** sets the Google result title and description, the canonical URL and the social-sharing title and description. Leave any of them empty to use the post's own title and excerpt.
- **Preview** shows the last saved version as readers will see it.
- On the list you can search, filter by status and category, sort, select several posts and apply an action. Actions that change many posts always ask for confirmation. Deleting cannot be undone.
- If someone else saved the post while you were editing, saving shows "This blog was changed in another session" and nothing is overwritten. Reload the post, copy your changes across, and save again.

## Portfolio (projects)

- The same workflow as blogs, with client, location, country, year, area, and a **Display order** (lower numbers first).
- **Gallery**: add images from the library, drag them to reorder, or use the arrow buttons. Add captions as needed.
- **Services** link the project to the services list.
- **Reordering on the list**: sort by **Display order** and clear the search and filters. Each row then has up and down arrows. A move swaps two projects on the current page and saves the new order straight away. To reorder across pages, move projects page by page, or change the **Display order** number on each project.

## Rich text editor

- Headings (2–6), bold, italic, underline, strikethrough, inline code, alignment, lists, quotes, code blocks, horizontal rules, links, tables and images from the library.
- Pasted or typed HTML is cleaned on save: scripts and inline event handlers are removed, and only http, https, mailto and tel links are kept.
- The word count and estimated reading time update as you type.

## Media library

- Upload images (JPEG, PNG, WebP, GIF), PDFs and videos (MP4, WebM). Files are checked by their contents; renamed files are rejected. Up to 20 files at a time.
- An image is visible on the public site only while a published post, a published project or a site setting uses it. Unused images stay private until they are used, so a draft's image is not public.
- Images are converted to WebP and resized to a maximum width. The original is kept privately for your records.
- Add alt text to every image. It is read by screen readers and search engines.
- A file that is used by a post or project cannot be deleted. The details panel lists where it is used.

## Categories, tags and services

- **Categories** have two tabs: blog and portfolio.
- **Deleting** an item that is in use asks you to choose where its content should move. The content is moved first, then the item is deleted.
- **Services** have a display order that controls how they appear on the site.

## Users (admins)

- Create users with a starting password of at least 12 characters, and share it through a secure channel. They can change it on their Profile page.
- To reset someone's password, edit them and enter a new one. Their other sessions are signed out.
- Deactivating a user signs them out everywhere. You cannot remove the last active admin.

## Settings (admins)

Site name and description, contact details, social links, default search and social image, logo, and how many posts and projects appear per page.

## Profile

Change your name and email, and your password. Changing your password signs you out on your other devices.

## Activity

The activity log lists changes made in the admin, newest first, with the person and the time. Filter by area.
