import { RouterProvider } from 'react-router-dom';
import { AnalysisSetupProvider } from '../features/new-analysis/AnalysisSetupContext';
import { router } from './router';

export function App() {
  return (
    <AnalysisSetupProvider>
      <RouterProvider router={router} />
    </AnalysisSetupProvider>
  );
}

export default App;
