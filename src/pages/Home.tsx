import './home/home.css';
import { Hero } from './home/Hero.tsx';
import { Cities, Night, Offers, Wish } from './home/Parts.tsx';

export const Home = () => <div className="home"><Hero /><Cities /><Wish /><Offers /><Night /></div>;
