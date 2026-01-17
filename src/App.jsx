import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Layout from './Layout';
import Login from './Pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import CarsPage from './Pages/Cars';
import AddCarPage from './Pages/AddCars';
import CarDetailsPage from './Pages/CarDetails';
import EditCarPage from './Pages/EditCar';

// Placeholder components for routes
const Home = () => <div className="p-6"><h1 className="text-2xl font-bold">Home Page</h1></div>;
const Reports = () => <div className="p-6"><h1 className="text-2xl font-bold">Reports Page</h1></div>;
const Payments = () => <div className="p-6"><h1 className="text-2xl font-bold">Payments Page</h1></div>;
const Statistics = () => <div className="p-6"><h1 className="text-2xl font-bold">Statistics Page</h1></div>;

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Route - Login */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Home />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/cars"
          element={
            <ProtectedRoute>
              <Layout>
                <CarsPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/cars/add"
          element={
            <ProtectedRoute>
              <Layout>
                <AddCarPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
  path="/cars/:id"
  element={
    <ProtectedRoute>
      <Layout>
        <CarDetailsPage />
      </Layout>
    </ProtectedRoute>
  }
/>
<Route
  path="/cars/edit/:id"
  element={
    <ProtectedRoute>
      <Layout>
        <EditCarPage />
      </Layout>
    </ProtectedRoute>
  }
/>
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Layout>
                <Reports />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute>
              <Layout>
                <Payments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/statistics"
          element={
            <ProtectedRoute>
              <Layout>
                <Statistics />
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;