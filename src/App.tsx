import { BrowserRouter, Link, Route, Routes } from "react-router-dom"
import { SiteChrome } from "@/components/Layout/SiteChrome.tsx"
import { PageWrap } from "@/components/PageIntro.tsx"
import { Button } from "@/components/ui/button.tsx"
import { BiologyPage } from "@/pages/BiologyPage.tsx"
import { ChemistryPage } from "@/pages/ChemistryPage.tsx"
import { DashboardPage } from "@/pages/DashboardPage.tsx"
import { GeographyPage } from "@/pages/GeographyPage.tsx"
import { HomePage } from "@/pages/HomePage.tsx"
import { PhysicsPage } from "@/pages/PhysicsPage.tsx"
import { PlansPage } from "@/pages/PlansPage.tsx"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteChrome />}>
          <Route index element={<HomePage />} />
          <Route path="chemistry" element={<ChemistryPage />} />
          <Route path="biology" element={<BiologyPage />} />
          <Route path="physics" element={<PhysicsPage />} />
          <Route path="geography" element={<GeographyPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route
            path="*"
            element={
              <PageWrap>
                <h1 className="font-display text-4xl font-semibold">That page is not on the lab map.</h1>
                <p className="mt-3 text-muted">The benches are chemistry, biology, physics, geography, plans, and the dashboard.</p>
                <Button asChild className="mt-6">
                  <Link to="/">Back to Pixel Hills</Link>
                </Button>
              </PageWrap>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
