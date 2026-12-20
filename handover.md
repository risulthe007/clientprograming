# Handover

## What I fixed after the user tests

- The Lineup page now shows the festival's artists. Before, it showed bakery products.
- The count on the Lineup page changes when I search or filter, for example "Showing 12 of 30".
- Each artist now has their own page, and there is a link back to the lineup.
- The Lineup link in the menu now goes to the same page (listing/) on all pages.

## What I did not fix

- The Tickets links still go to example.com. I do not have a real ticket page.
- The Quick answers popup can cover the text on the contact page.
- The contact page has no direct contact details.
- The festival dates are not shown. I do not have the real dates.

## Peer tests

I tested three sites and wrote a report for each one in the peer folder. 
# Handover: Pohjanpiha Festival website

## What changed from the plan
My plan had four pages: a home page with a ticket link, a lineup page, an area page and a contact form.
- The lineup page is now made with React and TypeScript. It is at listing/. The old listing.html is still in the repository.
- Each artist now has their own page.
- The area page loads the festival's details from the API.
- The contact form checks the question but does not send it, because no email service is connected.

## What the user tests showed
Three classmates tested my site.
- The lineup showed bakery products instead of artists. Fixed: it now loads the festival's artists.
 Commit: https://github.com/risulthe007/clientprograming/commit/bbfcf96
- The count stayed at "Showing 12 of 12". Fixed: it now changes when you search or filter.
 Commit: https://github.com/risulthe007/clientprograming/commit/f23ca20
- There was no page for one item. Fixed: each artist has their own page. 
Commit: https://github.com/risulthe007/clientprograming/commit/f23ca20
- The Lineup link in the menu was different on one page. Fixed. 
Commit: https://github.com/risulthe007/clientprograming/commit/91ebb04
- The Tickets links go to example.com. Not fixed: the client has not given me a real ticket address.
- The festival dates are not shown. Not fixed: I do not have confirmed dates and did not want to make any up.
- The Lineup link in the menu was different on one page. Fixed. 
Commit: https://github.com/risulthe007/clientprograming/commit/91ebb04
- The Tickets links go to example.com. Not fixed: the client has not given me a real ticket address.
- The festival dates are not shown. Not fixed: I do not have confirmed dates and did not want to make any up.

## Known issues and next steps
- The client should send the real ticket address. Then I change the Tickets links on all pages.
- The client should send the festival dates. Then I add them to the home page.
- The contact form needs an email service before it can send messages.