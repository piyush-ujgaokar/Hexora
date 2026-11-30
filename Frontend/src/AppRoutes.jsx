import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import DashBoard from "./pages/DashBoard";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { me } from "./features/api/me";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "./redux/userSlice";
import ProjectPage from "./pages/ProjectPage";
import Plan from "./pages/Plan";

const SessionContext = createContext(true);

const SessionLoading = () => (
  <div className="grid min-h-screen place-items-center bg-[#fbf8f2]">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e8d8ca] border-t-[#e96034]" />
  </div>
);

const SessionRoute = ({ children }) => {
  const checkingSession = useContext(SessionContext);
  const { userData } = useSelector((state) => state.user);

  if (checkingSession) {
    return <SessionLoading />;
  }

  return userData ? children : <Navigate to="/auth" replace />;
};

const AuthRoute = () => {
  const checkingSession = useContext(SessionContext);
  const { userData } = useSelector((state) => state.user);

  if (checkingSession) {
    return <SessionLoading />;
  }

  return userData ? <Navigate to="/dashboard" replace /> : <AuthPage />;
};

const AppRoutes = () => {
  const [checkingSession, setCheckingSession] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;
    const fetchCurrentUser = async () => {
      try {
        const data = await me();
        dispatch(setUserData(data));
      } catch (error) {
        dispatch(setUserData(null));
        if (error?.response?.status !== 401) {
          console.error("Unable to restore the current session:", error);
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    };

    fetchCurrentUser();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const router = useMemo(
    () =>
      createBrowserRouter([
        {
          path: "/",
          element: <LandingPage />,
        },
        {
          path: "/auth",
          element: <AuthRoute />,
        },
        {
          path: "/dashboard",
          element: (
            <SessionRoute>
              <DashBoard />
            </SessionRoute>
          ),
        },
        {
          path: "/project/:id",
          element: <ProjectPage />,
        },
        {
          path: "/plan",
          element: <Plan />,
        },
      ]),
    [],
  );

  return (
    <SessionContext.Provider value={checkingSession}>
      <RouterProvider router={router} />
    </SessionContext.Provider>
  );
};

export default AppRoutes;
