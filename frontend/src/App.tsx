import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { routes } from './routes';
import NotFound from './components/NotFound';
import { Toaster } from 'sonner';

const App: React.FC = () => (
  <Router>
    <div className='app'>
      <main className='main-content'>
        <Routes>
          {routes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          <Route
            path='*'
            element={<NotFound />}
          />
        </Routes>
      </main>
      <Toaster
        position="bottom-right"
        duration={5000}
        richColors
        closeButton
      />
    </div>
  </Router>
);

export default App;
