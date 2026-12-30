import SpaceMap from '../components/SpaceMap';
import { getPlanets, getSite } from '../lib/data';

export default function Home() {
  return <SpaceMap planets={getPlanets()} site={getSite()} />;
}
