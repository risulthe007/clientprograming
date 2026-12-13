import { Link, NavLink, Route, Routes } from 'react-router-dom';
import Listing from './Listing';
import ItemPage from './ItemPage';

function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <p>We could not find this page.</p>
      <p><Link to="/">Back to the lineup</Link></p>
    </main>
  );
}

export default function App() {
  return (
    <>
      <header>
        <nav aria-label="Main">
          <a href="../index.html">Home</a>
          <NavLink to="/" end>Lineup</NavLink>
          <a href="../about.html">Area</a>
          <a href="../contact.html">Contact</a>
          <a href="https://example.com">Tickets</a>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Listing />} />
        <Route path="/item/:id" element={<ItemPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer>
        <p>Pohjanpiha Festival, Alavus</p>
      </footer>
    </>
  );
}