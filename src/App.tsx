import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation, useParams } from 'react-router';
import { Shell } from './components/Shell.tsx';
import { Provider, useStore } from './lib/store.tsx';
import { headFor } from './meta.ts';
import { Home } from './pages/Home.tsx';
import { About, Contact, Credits, NotFound, Partners, Privacy, Tips } from './pages/Info.tsx';
import { Login } from './pages/Login.tsx';
import { CityPage, Destinations, Hidden } from './pages/Places.tsx';
import { Budget, Planner } from './pages/Planner.tsx';
import { Catalogue, ListingPage, Transport } from './pages/Services.tsx';
import { Search } from './pages/Search.tsx';
import { RouteList, RoutePage } from './pages/Routes.tsx';
import { When } from './pages/When.tsx';
import { Trip } from './pages/Trip.tsx';
import { Admin } from './pages/dash/Admin.tsx';
import { Partner } from './pages/dash/Partner.tsx';
import { Traveller } from './pages/dash/Traveller.tsx';

const Tour = () => <RoutePage slug={useParams().slug!} />;
const City = () => <CityPage id={useParams().id!} />;

function Pages() {
  const { path, lang } = useStore();
  const first = useRef(true);
  useEffect(() => {
    document.title = headFor(path, lang).title;
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [path, lang]);
  return (
    <Routes location={path}>
      <Route path="/" element={<Home />} />
      <Route path="/destinations" element={<Destinations />} />
      <Route path="/destinations/:id" element={<City />} />
      <Route path="/routes" element={<RouteList />} />
      <Route path="/routes/:slug" element={<Tour />} />
      <Route path="/when" element={<When />} />
      <Route path="/hidden" element={<Hidden />} />
      <Route path="/transport" element={<Transport />} />
      <Route path="/hotels" element={<Catalogue key="stay" kind="stay" />} />
      <Route path="/tours" element={<Catalogue key="experience" kind="experience" />} />
      <Route path="/guides" element={<Catalogue key="guide" kind="guide" />} />
      <Route path="/listing" element={<ListingPage />} />
      <Route path="/planner" element={<Planner />} />
      <Route path="/budget" element={<Budget />} />
      <Route path="/search" element={<Search />} />
      <Route path="/trip" element={<Trip />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Traveller />} />
      <Route path="/partner" element={<Partner />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/partners" element={<Partners />} />
      <Route path="/tips" element={<Tips />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/credits" element={<Credits />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export function App() {
  const { pathname } = useLocation();
  return <Provider pathname={pathname.endsWith('/') ? pathname : `${pathname}/`}><Shell><Pages /></Shell></Provider>;
}
