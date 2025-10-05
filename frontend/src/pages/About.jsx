import React from 'react'
import { assets } from '../assets/assets'

const About = () => {
  return (
    <div>
        
      <div className='text-center text-2xl pt-10 text-gray-500'>
        <p>ABOUT <span className='text-gray-700 font-medium'>US</span></p>
      </div>

      <div className='my-10 flex flex-col md:flex-row gap-12'>
        <img className='w-full md:max-w-[360px]' src={assets.about_image} alt='' />
        <div className='flex flex-col justify-center gap-6 md:w-2/4 text-sm text-gray-600'>
          <p>Pellentesque consectetur malesuada consectetur. Morbi id tempus ante, et tempus mauris. Sed sagittis fermentum enim, sit amet pretium massa egestas vitae</p>
          <p>Nunc pellentesque ex id nunc mollis, nec cursus dui interdum. Cras aliquet sem blandit elit tincidunt volutpat. Cras nec maximus quam, nec pulvinar enim. </p>
          <b className='text-gray-800'>Our Vision</b>
          <p>Etiam nulla velit, maximus ac imperdiet ut, vehicula eget velit. Suspendisse tempus accumsan ipsum et porttitor. Nunc est lectus, vulputate in turpis in, </p>
        </div>  
      </div>

      <div className='text-xl my-4'>
        <p>WHY <span className='text-gray-700 font-semibold'>CHOOSE US</span></p>
      </div>

      <div className='flex flex-col md:flex-row mb-20'>
        <div className='border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer'>
          <b>EFFICIENCY:</b>
          <p>Streamlined appointment scheduling that fits into your busy lifestyle</p>
        </div>
        <div className='border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer'>
          <b>CONVENIENCE:</b>
          <p>Access to a network of trusted healthcare professionals in your area.</p>
        </div>
        <div className='border px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white transition-all duration-300 text-gray-600 cursor-pointer'>
          <b>PERSONALIZATION:</b>
          <p>Thailored recommendations and reminders to help you stay on top of your health.</p>          
        </div>
      </div>

    </div>
  )
}

export default About