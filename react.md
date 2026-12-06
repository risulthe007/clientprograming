React vs vanilla

My lineup page is made with React, TypeScript and Vite. The other pages are plain HTML. The React code is in the app folder.

Numbers

Vanilla E4 React E5
 JS size (gzipped)  fill 8.97 KB,  84.77 kB 
 JS size (not compressed)  fill in 12.0 KB  266.00 kB 
CSS size (gzipped)  fill in 5.36 KB  1.47 kB 
Files for the listing, 1 form.js  10 .ts and .tsx 
Build step , none , npm run build

What was easier in React

- When the filter or search changes, React updates the page by itself. In vanilla I had to call the update functions myself.
- items.map is shorter than making elements with a loop.
- TypeScript tells me about null values before I run the code.

What was harder in React

- The page sends much more JavaScript, about 85 kB instead of a few kB.
- It needs Node, a build step and GitHub Actions.
- There are more files and new things to learn, like components, props and state.

My opinion

For one small page, vanilla JS is lighter and faster. React is better when many parts of the page use the same data, because I don't have to update everything by hand.