import { GameProvider } from './context/GameContext'
import MainLayout from './components/layout/MainLayout'

export default function App() {
  return (
    <GameProvider>
      <MainLayout />
    </GameProvider>
  )
}
