
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import RootNavigator from "./src/RootNavigator";
import { AuthProvider } from "./src/context/AuthContext";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  );
}
