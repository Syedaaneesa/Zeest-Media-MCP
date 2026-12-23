"use client"

import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    "name": "Shahparan Mithu",
    "location": "BD",
    "reviewCount": 1,
    "date": "2025-01-03",
    "rating": 5,
    "title": "Outstanding Service and Results from Zeest Media",
    "content": "Outstanding Service and Results from Zeest Media for Press Releases and Content Marketing. Zeest Media delivers high-quality press releases and guest posts with excellent communication, professionalism, and strong results.",
    "avatar": "https://user-images.trustpilot.com/6776eec6e073094e008fe07c/73x73.png",
    "reviewUrl": "https://www.trustpilot.com/reviews/6776eed00ee2b20c8e40a349"
  },
  {
    "name": "Kazi Golam Ettasham",
    "location": "BD",
    "reviewCount": 1,
    "date": "2024-07-10",
    "rating": 5,
    "title": "Great Service!",
    "content": "I've used their services twice now and I'm consistently impressed with the quality and willingness to go above and beyond.",
    "avatar": "https://user-images.trustpilot.com/668ea746f9eac02d1e85a0ba/73x73.png",
    "reviewUrl": "https://www.trustpilot.com/reviews/668ea7623811f3efe3ed5542"
  },
  {
    "name": "Nadya Rousseau",
    "location": "US",
    "reviewCount": 5,
    "date": "2024-06-15",
    "rating": 5,
    "title": "Zeest is ultra professional and delivers results!",
    "content": "Zeest is ultra professional and delivers high-quality PR results while offering competitive pricing. Highly recommended for press release distribution.",
    "avatar": null,
    "verified": true,
    "reviewUrl": "https://www.trustpilot.com/reviews/666cd44580f9c735ed15ae98"
  },
  {
    "name": "Ben Kou",
    "location": "US",
    "reviewCount": 2,
    "date": "2023-06-07",
    "rating": 5,
    "title": "Great service provider for Content Marketing Articles",
    "content": "Very helpful team with 24/7 communication. Great value for money and excellent guest posting services.",
    "avatar": null,
    "reviewUrl": "https://www.trustpilot.com/reviews/647fc000dc5c59db2f4bba34"
  },
  {
    "name": "Dan",
    "location": "DE",
    "reviewCount": 1,
    "date": "2023-05-31",
    "rating": 5,
    "title": "Great service provider",
    "content": "Very helpful communication and reliable guest posting service. Good pricing compared to competitors.",
    "avatar": null,
    "reviewUrl": "https://www.trustpilot.com/reviews/64775a2051bb366855052b94"
  },
  {
    "name": "Reba Reem",
    "location": "BD",
    "reviewCount": 1,
    "date": "2023-05-25",
    "rating": 5,
    "title": "Great service as promised",
    "content": "Trusted company with good guest posting services. Very satisfied.",
    "avatar": "https://user-images.trustpilot.com/646e63e4a59af40012a958aa/73x73.png",
    "reviewUrl": "https://www.trustpilot.com/reviews/646e640e6e9cc9d6501ab43e"
  },

]
const formatDate = (dateString?: string) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  return date.toISOString().split("T")[0]; // 2025-01-03
};
export default function TestimonialsSection() {
  return (
    <section className="py-24 bg-[#0B163F] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-[#D34586]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-[#1676BF]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            What Our Clients Say
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Trusted by hundreds of businesses worldwide
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name + index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="flex flex-col justify-between bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 h-full hover:bg-white/10 transition-all duration-500">
                <div>
                  {/* Rating (dynamic) */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating || 5)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 fill-[#D34586] text-[#D34586]"
                      />
                    ))}
                  </div>

                  <Quote className="w-10 h-10 text-[#D34586]/30 mb-4" />

                  {/* Review content */}
                  <p className="text-white/80 leading-relaxed mb-6">
                    {testimonial.content}
                  </p>
                </div>
                {/* Reviewer info */}
                <div className="flex items-center gap-4">
                  <img
                    src={
                      testimonial.avatar ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        testimonial.name
                      )}&background=0B163F&color=fff`
                    }
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-white/20"
                  />

                  <div>
                    <p className="font-semibold text-white">{testimonial.name}</p>

                    <div className="flex items-center gap-2 text-white/60 text-sm">
                      {testimonial.date && (
                        <span>{formatDate(testimonial.date)}</span>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          ))}




        </div>

        <div
          className="trustpilot-widget mt-10 flex w-full items-center justify-center"
          data-locale="en-US"
          data-template-id="56278e9abfbbba0bdcd568bc"
          data-businessunit-id="646e0b084121be1c9a928e43"
          data-style-height="52px"
          data-style-width="100%"
          data-token="b09b17d6-3a20-4838-b527-ce48295924d0"
        >
          <a
            href="https://www.trustpilot.com/review/zeestmedia.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Read Zeest Media reviews on Trustpilot"
            className="
      inline-flex items-center gap-3
      rounded-xl
      border border-green/10
      bg-[#fafafa]
      px-6 py-3
      text-lg font-semibold text-white
      shadow-lg shadow-[#00B67A]/20
      transition-all duration-300
      hover:scale-[1.02]
      
      hover:shadow-[#00B67A]/40
      active:scale-[0.98]
    "
          >
            <svg height="40" viewBox="20.5 248.5 600 147.3" width="120" xmlns="http://www.w3.org/2000/svg"><path d="m178.2 300.7h60.7v11.3h-23.9v63.7h-13.1v-63.7h-23.8zm58.1 20.7h11.2v10.5h.2c.4-1.5 1.1-2.9 2.1-4.3s2.2-2.7 3.7-3.8c1.4-1.2 3-2.1 4.8-2.8 1.7-.7 3.5-1.1 5.3-1.1 1.4 0 2.4.1 2.9.1.5.1 1.1.2 1.6.2v11.5c-.8-.2-1.7-.3-2.6-.4s-1.7-.2-2.6-.2c-2 0-3.9.4-5.7 1.2s-3.3 2-4.7 3.5c-1.3 1.6-2.4 3.5-3.2 5.8s-1.2 5-1.2 8v25.8h-12zm86.8 54.3h-11.8v-7.6h-.2c-1.5 2.8-3.7 4.9-6.6 6.6s-5.9 2.5-8.9 2.5c-7.1 0-12.3-1.7-15.5-5.3-3.2-3.5-4.8-8.9-4.8-16v-34.5h12v33.3c0 4.8.9 8.2 2.8 10.1 1.8 2 4.4 3 7.7 3 2.5 0 4.6-.4 6.3-1.2s3.1-1.8 4.1-3.1c1.1-1.3 1.8-2.9 2.3-4.7s.7-3.8.7-5.9v-31.5h12v54.3zm20.4-17.4c.4 3.5 1.7 5.9 4 7.4 2.3 1.4 5.1 2.1 8.3 2.1 1.1 0 2.4-.1 3.8-.3s2.8-.5 4-1c1.3-.5 2.3-1.2 3.1-2.2s1.2-2.2 1.1-3.7-.6-2.8-1.7-3.8-2.4-1.7-4-2.4c-1.6-.6-3.5-1.1-5.6-1.5s-4.2-.9-6.4-1.4-4.4-1.1-6.5-1.8-3.9-1.6-5.6-2.9c-1.6-1.2-3-2.7-3.9-4.6-1-1.9-1.5-4.1-1.5-6.9 0-3 .7-5.4 2.2-7.4 1.4-2 3.3-3.6 5.5-4.8s4.7-2.1 7.4-2.6 5.3-.7 7.7-.7c2.8 0 5.5.3 8 .9s4.9 1.5 6.9 2.9c2.1 1.3 3.8 3.1 5.1 5.2 1.4 2.1 2.2 4.7 2.6 7.7h-12.5c-.6-2.9-1.9-4.8-3.9-5.8-2.1-1-4.4-1.5-7.1-1.5-.8 0-1.9.1-3 .2-1.2.2-2.2.4-3.3.8-1 .4-1.9 1-2.6 1.7s-1.1 1.7-1.1 2.9c0 1.5.5 2.6 1.5 3.5s2.3 1.6 4 2.3c1.6.6 3.5 1.1 5.6 1.5s4.3.9 6.5 1.4 4.3 1.1 6.4 1.8 4 1.6 5.6 2.9c1.6 1.2 3 2.7 4 4.5s1.5 4.1 1.5 6.7c0 3.2-.7 5.9-2.2 8.2-1.5 2.2-3.4 4.1-5.7 5.5s-5 2.4-7.8 3.1c-2.9.6-5.7 1-8.5 1-3.4 0-6.6-.4-9.5-1.2s-5.5-2-7.6-3.5c-2.1-1.6-3.8-3.5-5-5.9-1.2-2.3-1.9-5.1-2-8.4h12.1v.1zm39.5-36.9h9.1v-16.4h12v16.3h10.8v8.9h-10.8v29c0 1.3.1 2.3.2 3.3.1.9.4 1.7.7 2.3.4.6 1 1.1 1.7 1.4.8.3 1.8.5 3.2.5.8 0 1.7 0 2.5-.1s1.7-.2 2.5-.4v9.3c-1.3.2-2.6.3-3.9.4-1.3.2-2.5.2-3.9.2-3.2 0-5.7-.3-7.6-.9s-3.4-1.5-4.5-2.6c-1.1-1.2-1.8-2.6-2.2-4.3s-.6-3.8-.7-6v-32h-9.1v-9.1zm40.3 0h11.3v7.4h.2c1.7-3.2 4-5.4 7-6.8s6.2-2.1 9.8-2.1c4.3 0 8 .7 11.2 2.3 3.2 1.5 5.8 3.5 7.9 6.2 2.1 2.6 3.7 5.7 4.7 9.2s1.6 7.3 1.6 11.2c0 3.7-.5 7.2-1.4 10.6-1 3.4-2.4 6.5-4.3 9.1s-4.3 4.7-7.3 6.3-6.4 2.4-10.4 2.4c-1.7 0-3.5-.2-5.2-.5s-3.4-.8-5-1.5-3.1-1.6-4.4-2.7c-1.4-1.1-2.5-2.4-3.4-3.8h-.2v27.1h-12v-74.4zm41.9 27.2c0-2.4-.3-4.8-1-7.1-.6-2.3-1.6-4.3-2.9-6.1s-2.9-3.2-4.7-4.3c-1.9-1.1-4.1-1.6-6.5-1.6-5 0-8.8 1.7-11.4 5.2-2.5 3.5-3.8 8.2-3.8 14 0 2.8.3 5.3 1 7.6s1.6 4.3 3 6c1.3 1.7 2.9 3 4.8 4s4 1.5 6.5 1.5c2.8 0 5-.6 6.9-1.7s3.4-2.6 4.7-4.3c1.2-1.8 2.1-3.8 2.6-6.1.5-2.4.8-4.7.8-7.1zm21.1-47.9h12v11.3h-12zm0 20.7h12v54.3h-12zm22.7-20.7h12v75h-12zm48.6 76.5c-4.3 0-8.2-.7-11.6-2.2s-6.2-3.4-8.6-5.9c-2.3-2.5-4.1-5.6-5.3-9.1s-1.9-7.4-1.9-11.5.6-7.9 1.9-11.4c1.2-3.5 3-6.5 5.3-9.1 2.3-2.5 5.2-4.5 8.6-5.9s7.3-2.2 11.6-2.2 8.2.7 11.6 2.2c3.4 1.4 6.2 3.4 8.6 5.9 2.3 2.5 4.1 5.6 5.3 9.1s1.9 7.3 1.9 11.4c0 4.2-.6 8-1.9 11.5s-3 6.5-5.3 9.1c-2.3 2.5-5.2 4.5-8.6 5.9s-7.2 2.2-11.6 2.2zm0-9.5c2.6 0 5-.6 6.9-1.7 2-1.1 3.5-2.6 4.8-4.4s2.2-3.9 2.8-6.1c.6-2.3.9-4.6.9-7 0-2.3-.3-4.6-.9-6.9s-1.5-4.3-2.8-6.1-2.9-3.2-4.8-4.3c-2-1.1-4.3-1.7-6.9-1.7s-5 .6-6.9 1.7c-2 1.1-3.5 2.6-4.8 4.3-1.3 1.8-2.2 3.8-2.8 6.1s-.9 4.6-.9 6.9c0 2.4.3 4.7.9 7s1.5 4.3 2.8 6.1 2.9 3.3 4.8 4.4c2 1.2 4.3 1.7 6.9 1.7zm31-46.3h9.1v-16.4h12v16.3h10.8v8.9h-10.8v29c0 1.3.1 2.3.2 3.3.1.9.4 1.7.7 2.3.4.6 1 1.1 1.7 1.4.8.3 1.8.5 3.2.5.8 0 1.7 0 2.5-.1s1.7-.2 2.5-.4v9.3c-1.3.2-2.6.3-3.9.4-1.3.2-2.5.2-3.9.2-3.2 0-5.7-.3-7.6-.9s-3.4-1.5-4.5-2.6c-1.1-1.2-1.8-2.6-2.2-4.3s-.6-3.8-.7-6v-32h-9.1v-9.1z" /><path d="m164.2 300.7h-54.9l-16.9-52.2-17 52.2-54.9-.1 44.4 32.3-17 52.2 44.4-32.3 44.4 32.3-16.9-52.2z" fill="#00b67a" /><path d="m123.6 344.7-3.8-11.8-27.4 19.9z" fill="#005128" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}