import { NavLink, Route, Routes } from 'react-router-dom';
import Listing from './Listing';
import ItemPage from './ItemPage';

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
      </Routes>
      <footer>
        <p>Pohjanpiha Festival, Alavus</p>
      </footer>
    </>
  );
}