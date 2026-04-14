import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import About from '../pages/About';
import AppLayout from '../layouts/app';
import Products from '../pages/Products';
import WhatsNew from '../pages/WhatsNew';
import SearchResults from '../pages/SearchResults';
import { useAuth } from '../contexts/auth';

export default function Main() {
    const { currentUser } = useAuth();
    return (
        <Router>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route path='/' element={<Home currentUser={currentUser} />} />
                    <Route path='/search' element={<SearchResults currentUser={currentUser} />} />
                    <Route path='/about' element={<About currentUser={currentUser} />} />
                    <Route path='/services' element={<Products currentUser={currentUser} />} />
                    <Route path='/whats-new' element={<WhatsNew currentUser={currentUser} />} />
                </Route>
            </Routes>
        </Router>
    );
};
