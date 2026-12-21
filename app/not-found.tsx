import Link from 'next/link'
export default function NotFound(){
 return <main className="lostCat"><img className="photo" src="/founders/OrangeBraincell.webp" alt="OrangeBraincell peering out of a box"/><small>404</small><h1>The cat knocked this page off the table.</h1><Link className="btn primary" href="/explore">Explore Cats</Link></main>
}
