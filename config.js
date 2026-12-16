/**
 * ============================================================
 *  SPIN-THE-WHEEL PRANK PAGE CONFIGURATION
 *  Customize your email, dummy promo copy, image holders, and wheel slices.
 * ============================================================
 */
window.SPIN_PRANK_CONFIG = {
  
  recipientEmail: "rayalaseemarappers@gmail.com",

  /**
   * 2. Subject line for the email you receive when your friend submits.
   */
  emailSubject: "Spin Wheel Prank — Your Friend Submitted Their Details!",

  /**
   * 3. Optional: Set to a slice index (0 to 3) to always land on that prize,
   *    or leave as null for a fair random spin.
   */
  forcePrizeIndex: null,

  /**
   * 4. Dummy promo text info shown on the offer page.
   */
  promo: {
    ribbonText: "LIMITED OFFER • SPIN & CLAIM EVENT",
    headline: "Spin the Wheel of Questionable Rewards!",
    subheadline:
      "Step 1: Spin the totally-official wheel below. Step 2: Enter your Name number and address to log your prize claim!",
   
  },

  /**
   * 5. Image holders — drop your own non-brand .png/.jpg/.webp images into assets/
   *    (or use customize.html) and update these paths.
   */
  images: {
    heroBanner: {
      src: "assets/images.jpg",
      alt: "Mega Parody Spin Offer banner placeholder",
      badge: "PROMO BANNER SLOT",
      fit: "cover"
    },
    prizeShowcase: [
      {
        id: "cash",
        title: "1,00,000 ₹ Rupees",
        caption: "Win 100000 ₹ Cash Prize.",
        tag: "TOP PRIZE",
        src: "assets/download.jpg",
        alt: "cash prize illustration",
        fit: "cover"
      },
      {
        id: "tv",
        title: "Invisible 8K Smart TV",
        caption: "Zero glare, zero pixels, 100% pure imagination display.",
        tag: "ULTRA RARE",
        src: "assets/tv.jpg",
        alt: "invisible TV prize illustration",
        fit: "cover"
      },
      {
        id: "fridge",
        title: "Room-Temp Mini Fridge",
        caption: "Eco-friendly zero-electricity cooling (stays ambient temp).",
        tag: "FAN FAVORITE",
        src: "assets/fridge.png",
        alt: "empty mini fridge prize illustration",
        fit: "cover"
      },
	{
        id: "sarees",
        title: "Kanchi pattu sarees",
        caption: "Top rated dharmavaram kanchi pattu sarees.",
        tag: "FAN FAVORITE",
        src: "assets/sarees.png",
        alt: "Sarees kanchi Pattu",
        fit: "cover"
      },
{
        id: "cash",
        title: "50,000 Cash prize",
        caption: "WIn 50,000 cash prize.",
        tag: "FAN FAVORITE",
        src: "assets/download.jpg",
        alt: "50k cash prize illustration",
        fit: "cover"
      },
{
        id: "fridge",
        title: "Room-cooling central AC",
        caption: "Eco-friendly zero-electricity cooling (stays ambient temp).",
        tag: "FAN FAVORITE",
        src: "assets/AC.png",
        alt: "AC illustrataion",
        fit: "cover"
      }
    ]
  },

  wheelPrizes: [
    {
      shortLabel: "1L Rupees",
      fullTitle: "1,00,000 Monopoly Dollars",
      description: "Congratulations! You won ₹ 1,00,000 Rupees.",
      color: "#10B981",
      textColor: "#042F2E"
    },
    {
      shortLabel: "Invisible TV",
      fullTitle: "Invisible 8K Smart TV",
      description: "Enjoy crystal-clear imaginary entertainment with zero pixels and zero TV.",
      color: "#3B82F6",
      textColor: "#EFF6FF"
    },
    {
      shortLabel: "Mini Fridge",
      fullTitle: "Empty Room-Temp Mini Fridge",
      description: "Keeps your food and drinks at the exact temperature of whatever room it's in.",
      color: "#8B5CF6",
      textColor: "#F5F3FF"
    },
    {
      shortLabel: "₹ 50,000 Rupees",
      fullTitle: "₹ 50,000 ",
      description: "Awesome! You won 50,000 Rupees.",
      color: "#F59E0B",
      textColor: "#451A03"
    },
	
	{
      shortLabel: "Kanchi Pattu Sarees",
      fullTitle: "Kanchi pattu sarees ",
      description: "Awesome! You won 5 kanchi pattu sarees.",
      color: "#F590C7",
      textColor: "#451A03"
    },
{
      shortLabel: "Central AC",
      fullTitle: "Cooling Central AC",
      description: "Awesome! Central AC.",
      color: "#F39F04",
      textColor: "#451A03"
    }

  ]
};
