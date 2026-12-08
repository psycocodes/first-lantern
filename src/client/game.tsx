import { createRoot } from 'react-dom/client';
import { StateGallery } from './StateGallery';
import { Game } from './screens/Game';
import './styles/tokens.css';

createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).has('mock') && new URLSearchParams(location.search).has('gallery') ? <StateGallery /> : <Game />);
