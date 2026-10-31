import { HomeContent } from '@/components/home/HomeContent';
import { isDevMode } from '@/lib/devMode';

export default function HomePage() {
  return <HomeContent devMode={isDevMode()} />;
}
