import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CreateRFP from './pages/CreateRFP';
import RFPList from './pages/RFPList';
import RFPDetails from './pages/RFPDetails';
import Vendors from './pages/Vendors';
import Comparison from './pages/Comparison';
import './App.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create-rfp" element={<CreateRFP />} />
          <Route path="/rfps" element={<RFPList />} />
          <Route path="/rfp/:id" element={<RFPDetails />} />
          <Route path="/rfp/:id/compare" element={<Comparison />} />
          <Route path="/vendors" element={<Vendors />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
