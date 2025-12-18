import Connection from './pages/Connection'
import {Routes, Route} from 'react-router-dom'
import FlyerGenerator from './pages/FlyerGenerator'
import Dashboard from './pages/Dashboard'
import BulkMessaging from './pages/BulkMessaging'
import Verify from './pages/Verify'

function App() {
    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/flyers" element={<FlyerGenerator />} />
            <Route path="/bulk" element={<BulkMessaging />} />
            <Route path="/connection" element={<Connection />} />
            <Route path="/verify/:id" element={<Verify />} />
        </Routes>
    )
}
export default App