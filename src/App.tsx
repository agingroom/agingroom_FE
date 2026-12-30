import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ComponentsPreview from './pages/ComponentsPreview'

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="*" element={<ComponentsPreview />} />
    </Routes>
  </BrowserRouter>
)

export default App
