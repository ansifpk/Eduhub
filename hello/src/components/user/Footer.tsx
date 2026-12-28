import RevealUp from "../motions/RevealUp";

function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="mb-4 text-lg font-semibold">EduHub: Empowering learners everywhere.</h2>
        
        <RevealUp>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          
          {/* Column 1 */}
          <div>
            <h3 className="mb-4 font-semibold">Explore</h3>
           <ul className="space-y-2 text-gray-400">
               {['Courses', 'Categories', 'Pricing'].map((val)=>(
                <li key={val} >{val}</li>
              ))}
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <h3 className="mb-4 font-semibold">Company</h3>
            <ul className="space-y-2 text-gray-400">
               {[' About Us', 'Careers', 'Blog', 'Contact'].map((val)=>(
                <li key={val} >{val}</li>
              ))}
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h3 className="mb-4 font-semibold">Support</h3>
            <ul className="space-y-2 text-gray-400">
              {['Help Center', 'FAQ', 'Terms of Service', 'Privacy Policy'].map((val)=>(
                <li key={val} >{val}</li>
              ))}
            </ul>
          </div>

          {/* Column 4 */}
          <div>
            <h3 className="mb-4 font-semibold">Follow us</h3>
            <ul className="space-y-2 text-gray-400">
              {['Facebook' , 'Instagram' , 'LinkedIn' , 'YouTube' , "X"].map((val)=>(
                <li key={val} >{val}</li>
              ))}
            </ul>
          </div>

          </div>
        </RevealUp>
       
       
        <br />
        <hr />
        <br />
        
        <div>
          <h2 className="mb-4 text-4xl font-bold">EduHub</h2>
          <p>© 2026 EduHub. All rights reserved.</p>  
        </div>
      </div>
    </footer>
  );
}

export default Footer;