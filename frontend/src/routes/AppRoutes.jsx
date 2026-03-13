import {BrowserRouter,Route,Routes} from "react-router-dom"
import AddproductPage from "../../pages/AddproductPage.jsx"

const AppRoutes = ()=>{
    return(
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<AddproductPage/>}/>
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes