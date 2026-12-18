import React from 'react';
import ReactDOM from 'react-dom/client';
import { ToastContainer } from 'react-toastify';
import { App } from './App';
import 'react-toastify/dist/ReactToastify.css';
import './styles/variables.css';
import './styles/global.css';
import './styles/Viewer3D.css';
import './styles/Store.css';
import './styles/Admin.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <>
      <App />
      <ToastContainer
        position="bottom-right"
        autoClose={3400}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        pauseOnHover
        draggable
        theme="dark"
      />
    </>
  </React.StrictMode>
);
