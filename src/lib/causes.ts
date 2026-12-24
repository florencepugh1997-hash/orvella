export type Cause = {
  id: string;
  title: string;
  text: string;
  longText: string;
  image: string;
};

export const causes: Cause[] = [
  {
    id: "slum-children",
    title: "Children in the Slums",
    text: "Shelter, meals and safety for kids growing up in poverty.",
    longText:
      "The kids we support live where the roads turn to mud when it rains and the roofs leak when it doesn't. What they need is not pity but basics: a meal that fills them up, a blanket at night, a school bag with their name in it, and adults who check on them every day. Your gift pays for those things week after week. It also pays the volunteers who stay late at the community centre and the social worker who makes sure a family that stops showing up gets a visit. Fed and safe kids do better in school, and that is the whole point.",
    image: "/childreninslums.JPG",
  },
  {
    id: "cancer-care",
    title: "Cancer Patients",
    text: "Treatment support and comfort for people fighting cancer.",
    longText:
      "Cancer rarely arrives on its own. It takes the job, the savings and often the strength of everyone around the patient. Our role is to lift some of that weight: hospital bills, medicine that would otherwise go unpaid, transport to the clinic for patients who live hours away, and the small mercies that matter when you are scared, like a warm meal and someone sitting with you when the news is hard to hear. Many patients we help say the money saved them and the company kept them going. We try to provide both.",
    image: "/cancer.JPG",
  },
  {
    id: "education",
    title: "Education for All",
    text: "Books, uniforms and school fees for children who can't afford them.",
    longText:
      "A child can be the brightest in their class and still lose a year of school because the fees are two months late. That is the situation we see over and over. Your gift covers the practical things: term fees, uniforms that fit, shoes that last, exercise books and pencils, and the occasional pair of glasses for a child who has been squinting at the board for months. We pay schools directly so the money lands where it should. The studying and the dreaming, the children take care of themselves.",
    image: "/education.JPG",
  },
  {
    id: "hunger-relief",
    title: "Hunger Relief",
    text: "Food parcels for families who don't know where the next meal comes from.",
    longText:
      "Hunger here is not dramatic. It is quiet: a parent skipping a meal so a child can eat, a family watering down porridge, a shop that runs out of bread by noon. We respond with food parcels that actually feed a household for a week, rice, beans, oil, sugar, salt and sometimes flour for a special day. We prioritise homes with babies, elders and sick members, because that is where a shortage hurts most. And we deliver to the door, because the families who need this most are often the ones who cannot travel to a distribution point.",
    image: "/hungerrelief.JPG",
  },
  {
    id: "clean-water",
    title: "Clean Water",
    text: "Safe drinking water and wells for rural communities.",
    longText:
      "Most people never think about water until the tap runs dry. In the communities we work with, water is a daily chore and a daily danger: a walk at dawn to a pond, a bucket carried home on a head, a child with fever every rainy season. A working borehole changes the arithmetic of a whole village. Women and girls get hours back, sickness drops, and the pump committee we train keeps it running long after the drilling truck leaves. Clean water is boring in the best possible way. It simply works, every day, for everyone.",
    image: "/cleanwater.JPG",
  },
  {
    id: "elderly-care",
    title: "Elderly Care",
    text: "Company, care and essentials for lonely and vulnerable elders.",
    longText:
      "Old age is lonely in every culture, but for the elders we visit it is also poor and sometimes dangerous. Some have not had a visitor in weeks. Some manage on one meal a day. Our volunteers go out weekly with groceries, medicine and, most importantly, time: to listen to stories, check the roof, carry water, write a letter home. We are not doctors and we do not pretend to be. We are neighbours with supplies. For an elder who has been forgotten, that can be the difference between enduring and living.",
    image: "/eldercare.JPG",
  },
  {
    id: "marie-stevens",
    title: "Marie Stevens' Recovery",
    text: "One woman's fight back from a severe brain injury, and the care that keeps it going.",
    longText:
      "Marie Stevens woke up in a hospital ward she did not recognise, after a car crash left her with a severe traumatic brain injury. The surgery was only the first chapter. What follows is longer and less dramatic: round-the-clock care, therapy several times a week, follow-up appointments that add up to a year of work, and a home adapted so she can live in it with dignity. Her friends and family set a goal of $580,000 to cover the whole road, because care like this does not fit into a single invoice or a single month. Every gift goes straight to her treatment and care team.",
    image: "/accident.JPG",
  },
  {
    id: "mothers-babies",
    title: "Mothers & Newborns",
    text: "Health checks and baby supplies for struggling young mothers.",
    longText:
      "A first baby is supposed to be joyful, and for a young mother with no money and no family nearby it often arrives with fear. We meet her early: antenatal visits so complications are caught in time, a delivery kit so she arrives at the clinic prepared, and a bundle of essentials for the baby, blankets, soap, clothes and a warm place to sleep. After the birth comes the part nobody prepares you for, the sleepless weeks, and that is where our peer groups matter. Experienced mothers nearby, who have done it before, are worth more than any pamphlet.",
    image: "/mothersandnewborns.JPG",
  },
];

// Photos for the overlapping gallery section on the home page.
// Add new pictures to public/ and list them here.
export const gallery: { src: string; alt: string }[] = [
  { src: "/don1.JPG", alt: "Photo from our field work" },
  { src: "/don2.JPG", alt: "Community photo from our outreach" },
  { src: "/don3.JPG", alt: "A moment from our community visits" },
  { src: "/don4.JPG", alt: "Photo from our outreach work" },
  { src: "/childreninslums.JPG", alt: "Children in the community we serve" },
  { src: "/cleanwater.JPG", alt: "A clean water point in a rural village" },
  { src: "/charity1.JPG", alt: "A moment from an Orvella Cares outreach" },
  { src: "/charity2.JPG", alt: "Families and volunteers on a distribution day" },
];