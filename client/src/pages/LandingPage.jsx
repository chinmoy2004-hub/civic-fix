import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Features from '../components/Features'
import Stats from '../components/Stats'
import Categories from '../components/Categories'
import CallToAction from '../components/CallToAction'

function LandingPage({ onSignIn, onSignUp, onReport, user, onLogout }) {
  return (
    <div className="landing-root min-h-screen bg-white font-sans text-ink">
  <Navbar
  onSignIn={onSignIn}
  onSignUp={onSignUp}
  user={user}
  onSignOut={onLogout}
/>
      <main>
        <Hero onReport={onReport} />
        <Features />
        <Stats />
        <Categories onReport={onReport} />
        <CallToAction onJoin={onSignUp} />
      </main>
    </div>
  )
}
export default LandingPage
