import './home/home.css';
import { Hero } from './home/Hero.tsx';
import { Journey } from './home/Journey.tsx';
import { LivePlan, Night, Offers, Services } from './home/Parts.tsx';

export const Home = () => <div className="home"><Hero /><Journey /><Services /><LivePlan /><Offers /><Night /></div>;
