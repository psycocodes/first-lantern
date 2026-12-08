import { createRoot } from 'react-dom/client';
import { Game } from './screens/Game';
import './styles/tokens.css';

createRoot(document.getElementById('root')!).render(<Game />);
