export default function FooterSection() {
  return (
    <footer className="bg-secondary mt-16 p-4">
      <div className="w-full md:max-w-7xl  mx-auto">
        <div className="w-full flex flex-col md:flex-row gap-8 md:gap-4">
          <div className="flex-1/2 mb-8 md:mb-0">
            <img
              src="/gands-logo.png"
              alt="Gands Logo"
              className="h-10 object-contain mx-auto md:mx-0"
            />
            <p className="text-sm mt-2 text-muted-foreground text-center md:text-start max-w-full lg:max-w-2/3">
              Gands adalah platform top-up & pembayaran digital yang memudahkan pembelian pulsa,
              paket data, game voucher, dan layanan digital lainnya secara cepat, aman, dan
              transparan
            </p>
            {/* <address className="not-italic mt-4 text-xs leading-relaxed text-muted-foreground text-center md:text-start max-w-full lg:max-w-2/3">
              Jl. Raya Bandung Durenan, Desa Gandong, Kec. Bandung,
              <br className="hidden md:block" />
              Kab. Tulungagung, Jawa Timur, Kode Pos 66274
            </address> */}
          </div>
          <div className="flex-1 mb-8 md:mb-0">
            <div className="flex flex-row gap-4 items-start">
              <div className="flex-1">
                <h2 className="font-semibold text-foreground">Menu</h2>
                <ul>
                  <li>
                    <a href="/about" className="text-sm text-muted-foreground">
                      Tentang Kami
                    </a>
                  </li>
                  <li>
                    <a href="/contact" className="text-sm text-muted-foreground">
                      Kontak
                    </a>
                  </li>
                  <li>
                    <a href="/privacy-policy" className="text-sm text-muted-foreground">
                      Kebijakan Privasi
                    </a>
                  </li>
                  <li>
                    <a href="/terms-of-service" className="text-sm text-muted-foreground">
                      Syarat dan Ketentuan
                    </a>
                  </li>
                </ul>
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-foreground">Lainnya</h2>
                <ul>
                  <li>
                    <a href="/faq" className="text-sm text-muted-foreground">
                      FAQ
                    </a>
                  </li>
                  <li>
                    <a href="/support" className="text-sm text-muted-foreground">
                      Dukungan
                    </a>
                  </li>
                  <li>
                    <a href="/blog" className="text-sm text-muted-foreground">
                      Blog
                    </a>
                  </li>
                  <li>
                    <a href="/careers" className="text-sm text-muted-foreground">
                      Karir
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="flex-1">
            <div className="flex flex-row gap-4 md:flex-col md:gap-0">
              <div className="flex-1">
                <h2 className="font-semibold text-foreground">Hubungi Kami</h2>
                <ul>
                  <li>
                    <a href="/about" className="text-sm text-muted-foreground">
                      Masalah Transaksi
                    </a>
                  </li>
                  <li>
                    <a href="/contact" className="text-sm text-muted-foreground">
                      Gabung Reseller
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="text-sm text-muted-foreground mt-10 text-center md:text-left">
          &copy; {new Date().getFullYear()} Gands. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
