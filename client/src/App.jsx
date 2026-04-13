import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProblemDetail from './pages/ProblemDetail';
import CreateProblem from './pages/CreateProblem';
import Dashboard from './pages/Dashboard';
import Leaderboard from './pages/Leaderboard';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Routes>
        {/* Auth pages — no Navbar */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* All other pages — with Navbar */}
        <Route
          path="*"
          element={
            <>
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/problems/:id" element={<ProblemDetail />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />

                  {/* Protected routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/problems/new"
                    element={
                      <ProtectedRoute>
                        <CreateProblem />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </main>

              {/* Footer */}
              <footer className="border-t border-gray-200 dark:border-gray-800 py-6 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                  <p className="text-sm text-gray-400">
                    © {new Date().getFullYear()} CrowdSolvex · Crowd-Powered Problem Solving Marketplace
                  </p>
                </div>
              </footer>
            </>
          }
        />
      </Routes>
    </div>
  );
}
