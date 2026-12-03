-- Zinapoya writing bank: 60 Part 1 tasks, 60 Part 2 questions, 360 sample answers.
-- Made by scripts/build-writing-bank.mjs from the teacher's Markdown file. Do not edit by hand.
-- Run after supabase/migrations/12_writing_bank.sql (Supabase → SQL Editor → Run). Safe to run again.
begin;
insert into public.writing_tasks (id, grp, n, title, genre, intro, from_name, input, task11, task12, instruction, points) values
($zp$m01-the-fitness-club-closes-for-a-month$zp$, $zp$1$zp$, 1, $zp$The fitness club closes for a month$zp$, null, $zp$You are a member of a fitness club. You received this email from the club manager.$zp$, $zp$Mark Collins, Club Manager$zp$, $zp$Dear members,

We are sorry to tell you that the club will be closed for the whole of next month. We are repairing the changing rooms and putting in new equipment. You will not pay for that month. We would like to know what you think. Which new equipment would you like us to buy, and what could we offer members while the club is closed?

Best regards, Mark Collins, Club Manager$zp$, $zp$Write an email to your friend, who is also a member. Tell them how you feel about the news and what you will do to stay fit next month. Write about 50 words.$zp$, $zp$Write an email to the manager. Say how you feel about the closure, which equipment you would like and what the club could offer members. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the closure."},{"text":"Say which equipment you would like."},{"text":"Say what the club could offer members."}]$zp$::jsonb),
($zp$m02-the-film-club-needs-a-new-place-to-meet$zp$, $zp$1$zp$, 2, $zp$The film club needs a new place to meet$zp$, null, $zp$You are a member of a university film club. You received this email from the club president.$zp$, $zp$Nodira Usmonova, Club President$zp$, $zp$Dear film club members,

Our cinema hall will be closed for four weeks from 1 March because the seats and the sound system are being replaced. We don't want to stop our weekly meetings, so there are two options: online screenings or meetings in a cafe near the university. Which option do you prefer, and why? Also, which film should we show on our reopening night?

Kind regards, Nodira Usmonova, Club President$zp$, $zp$Write an email to your friend, who is also in the club. Tell them how you feel about the news and which option you prefer. Write about 50 words.$zp$, $zp$Write an email to the club president. Say how you feel, which option you prefer and why, and suggest a film for the reopening night. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Say which option you prefer and why."},{"text":"Suggest a film for the reopening night."}]$zp$::jsonb),
($zp$m03-volunteer-training-is-delayed$zp$, $zp$1$zp$, 3, $zp$Volunteer training is delayed$zp$, null, $zp$You signed up to volunteer at a children's centre. You received this email from the volunteer coordinator.$zp$, $zp$Rustam Aliev, Volunteer Coordinator$zp$, $zp$Dear volunteers,

Unfortunately, the training session planned for this Saturday has been moved to 20 May because our trainer is ill. We know many of you were looking forward to starting work at the children's centre. Please tell us how you feel about the delay and whether the new date suits you. We would also like to hear which topics you want the training to cover.

Best wishes, Rustam Aliev, Volunteer Coordinator$zp$, $zp$Write an email to your friend, who also signed up. Tell them how you feel and what you could do together before the training. Write about 50 words.$zp$, $zp$Write an email to the coordinator. Say how you feel about the delay, whether the new date suits you and which topics the training should cover. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the delay."},{"text":"Say whether the new date suits you."},{"text":"Say which topics the training should cover."}]$zp$::jsonb),
($zp$m04-the-robotics-club-trip-is-cancelled$zp$, $zp$1$zp$, 4, $zp$The robotics club trip is cancelled$zp$, null, $zp$You are a member of a technology club. You received this email from the club leader.$zp$, $zp$Anvar Sobirov, Club Leader$zp$, $zp$Dear members,

I am sorry to say that our trip to the robotics exhibition in Tashkent next Friday has been cancelled. The bus company told us yesterday that they have no driver. You can choose a full refund, or you can keep your place for a trip to the same exhibition next month. Please let me know which you prefer and how you feel about the situation. Any ideas for a club activity on Friday instead are welcome.

Regards, Anvar Sobirov, Club Leader$zp$, $zp$Write an email to your friend, who is also in the club. Tell them how you feel about the news and what you have decided to do. Write about 50 words.$zp$, $zp$Write an email to the club leader. Say how you feel, whether you want a refund or a place next month, and suggest an activity for Friday. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Say whether you want a refund or a place next month."},{"text":"Suggest an activity for Friday."}]$zp$::jsonb),
($zp$m05-the-cooking-club-party-is-cancelled$zp$, $zp$1$zp$, 5, $zp$The cooking club party is cancelled$zp$, null, $zp$You are a member of a cooking club. You received this email from the club organiser.$zp$, $zp$Gulnora Saidova, Club Organiser$zp$, $zp$Hello everyone,

I'm afraid our end-of-year food party on 28 December has to be cancelled. The kitchen we rented failed a safety check and we could not find another one in time. We have already spent your 50,000 so'm fee on ingredients, so we cannot give refunds. What do you think about this? How should we use the ingredients, and what could we do to celebrate the end of the year instead?

Best wishes, Gulnora Saidova, Club Organiser$zp$, $zp$Write an email to your friend, who is also in the club. Tell them how you feel about the news and what you think about the money. Write about 50 words.$zp$, $zp$Write an email to the organiser. Say how you feel, what the club could do with the ingredients and how members could celebrate instead. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Say what the club could do with the ingredients."},{"text":"Say how members could celebrate instead."}]$zp$::jsonb),
($zp$m06-the-travel-club-needs-a-speaker$zp$, $zp$1$zp$, 6, $zp$The travel club needs a speaker$zp$, null, $zp$You are a member of a travel club. You received this email from the club secretary.$zp$, $zp$Lisa Brown, Club Secretary$zp$, $zp$Dear members,

Every month one member gives a short talk about a trip they have taken. Our speaker for next month has moved to another city, so we need a volunteer. Would you like to give the talk? If so, please tell us where you travelled and what you would like to talk about. If not, please suggest a topic you would like to hear about.

Thank you, Lisa Brown, Club Secretary$zp$, $zp$Write an email to your friend, who is also in the club. Tell them about the email and whether you will volunteer. Write about 50 words.$zp$, $zp$Write an email to the club secretary. Offer to give the talk, say where you travelled and what you would like to talk about. Write 120–150 words.$zp$, null, $zp$[{"text":"Offer to give the talk."},{"text":"Say where you travelled."},{"text":"Say what you would like to talk about."}]$zp$::jsonb),
($zp$m07-yoga-classes-are-cancelled$zp$, $zp$1$zp$, 7, $zp$Yoga classes are cancelled$zp$, null, $zp$You are a member of a sports centre. You received this email from the centre manager.$zp$, $zp$Botir Kholmatov, Centre Manager$zp$, $zp$Dear members,

We are sorry to inform you that our evening yoga classes will stop from next week because the teacher has left the centre. We are looking for a new teacher, but this may take two or three months. We cannot give refunds for the monthly membership, but you can join any other class at no extra cost. How do you feel about this change? Which other classes would you like us to offer?

Kind regards, Botir Kholmatov, Centre Manager$zp$, $zp$Write an email to your friend, who also goes to the yoga classes. Tell them how you feel about the news and what you will do now. Write about 50 words.$zp$, $zp$Write an email to the centre manager. Say how you feel about the change and the refund, and suggest which classes the centre should offer. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the change and the refund."},{"text":"Suggest which classes the centre should offer."}]$zp$::jsonb),
($zp$m08-the-online-shop-adds-delivery-charges$zp$, $zp$1$zp$, 8, $zp$The online shop adds delivery charges$zp$, null, $zp$You often buy clothes from an online shop. You received this email from the shop.$zp$, $zp$The StyleBox Team$zp$, $zp$Dear customer,

From 1 April, we will charge 25,000 so'm for delivery on all orders under 300,000 so'm. Orders over this amount will still have free delivery. We have made this change because delivery costs have risen. We value your opinion. How do you feel about this change, and what else could we do to keep our customers happy?

Best wishes, The StyleBox Team$zp$, $zp$Write an email to your friend, who also shops there. Tell them about the change and how you feel about it. Write about 50 words.$zp$, $zp$Write an email to the shop. Say how you feel about the delivery charge and suggest what the shop could do to keep customers happy. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the delivery charge."},{"text":"Suggest what the shop could do to keep customers happy."}]$zp$::jsonb),
($zp$m09-the-authors-visit-is-cancelled$zp$, $zp$1$zp$, 9, $zp$The author's visit is cancelled$zp$, null, $zp$You are a member of a book club. You received this email from the club organiser.$zp$, $zp$Diyora Kasimova, Club Organiser$zp$, $zp$Dear book lovers,

I'm sorry to tell you that the writer Laura Mills cannot come to our meeting on Thursday because of a family problem. Instead, she has offered to sign copies of her new novel, which members can buy for 120,000 so'm. Please let me know how you feel about this, whether you would like a signed copy, and what we should do at Thursday's meeting instead.

Best wishes, Diyora Kasimova, Club Organiser$zp$, $zp$Write an email to your friend, who is also in the club. Tell them how you feel about the news and whether you will buy a signed book. Write about 50 words.$zp$, $zp$Write an email to the organiser. Say how you feel, whether you want a signed copy and what the club could do on Thursday instead. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Say whether you want a signed copy."},{"text":"Say what the club could do on Thursday instead."}]$zp$::jsonb),
($zp$m10-feedback-on-a-smartwatch$zp$, $zp$1$zp$, 10, $zp$Feedback on a smartwatch$zp$, null, $zp$You bought a smartwatch from an online electronics shop two weeks ago. You received this email from the shop.$zp$, $zp$TechZone Customer Service$zp$, $zp$Dear customer,

Thank you for buying the FitPro 5 smartwatch from TechZone. We would like to hear about your experience. Are you happy with the watch? Have you had any problems with it? If something is wrong, please tell us whether you would prefer a refund or a replacement.

Best regards, TechZone Customer Service$zp$, $zp$Write an email to your friend, who wants to buy the same watch. Tell them about your experience and give them advice. Write about 50 words.$zp$, $zp$Write an email to the shop. Describe the problem you have had with the watch and say whether you want a refund or a replacement. Write 120–150 words.$zp$, null, $zp$[{"text":"Describe the problem you have had with the watch."},{"text":"Say whether you want a refund or a replacement."}]$zp$::jsonb),
($zp$m11-feedback-on-a-hotel-stay$zp$, $zp$1$zp$, 11, $zp$Feedback on a hotel stay$zp$, null, $zp$You stayed at a hotel last weekend. You received this email from the hotel manager.$zp$, $zp$Elena Petrova, Hotel Manager$zp$, $zp$Dear guest,

Thank you for staying at the Silk Road Hotel. We are always trying to improve our service, so we would like to hear about your stay. What did you think of your room and our staff? Was there anything you were not happy with? What could we do to make your next stay better?

Kind regards, Elena Petrova, Hotel Manager$zp$, $zp$Write an email to your friend, who is planning to stay at the same hotel. Tell them about your stay and whether you recommend it. Write about 50 words.$zp$, $zp$Write an email to the hotel manager. Describe your stay, explain what you were not happy with and suggest how the hotel could improve. Write 120–150 words.$zp$, null, $zp$[{"text":"Describe your stay."},{"text":"Explain what you were not happy with."},{"text":"Suggest how the hotel could improve."}]$zp$::jsonb),
($zp$m12-the-college-talent-show$zp$, $zp$1$zp$, 12, $zp$The college talent show$zp$, null, $zp$You watched your college's talent show last week. You received this email from the student council.$zp$, $zp$Student Council$zp$, $zp$Dear students,

Thank you to everyone who came to our talent show last Friday. We hope you enjoyed it! We want next year's show to be even better, so please tell us what you liked and what you did not like. Would you like to take part next year? If so, what would you do on stage?

Best wishes, Student Council$zp$, $zp$Write an email to your friend, who missed the show. Tell them about the show and how you felt about it. Write about 50 words.$zp$, $zp$Write an email to the student council. Say what you liked and did not like about the show, whether you will take part next year and what you would do. Write 120–150 words.$zp$, null, $zp$[{"text":"Say what you liked and did not like about the show."},{"text":"Say whether you will take part next year."},{"text":"Say what you would do."}]$zp$::jsonb),
($zp$m13-the-bike-rental-service-changes-its-prices$zp$, $zp$1$zp$, 13, $zp$The bike rental service changes its prices$zp$, null, $zp$You often use a bike rental service in your city. You received this email from the company.$zp$, $zp$CityBike Team$zp$, $zp$Dear user,

From next month, the price of renting a bike will increase from 3,000 to 5,000 so'm per hour. This is because we are adding 200 new electric bikes and more parking stations. We would like to know what you think about the new prices and how you use our bikes. What else could we do to improve our service?

Thank you, CityBike Team$zp$, $zp$Write an email to your friend, who also uses the bikes. Tell them about the change and how you feel about it. Write about 50 words.$zp$, $zp$Write an email to the company. Say how you feel about the new prices, explain how you use the bikes and suggest how they could improve the service. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the new prices."},{"text":"Explain how you use the bikes."},{"text":"Suggest how they could improve the service."}]$zp$::jsonb),
($zp$m14-the-english-course-timetable-changes$zp$, $zp$1$zp$, 14, $zp$The English course timetable changes$zp$, null, $zp$You are taking an evening English course. You received this email from the course director.$zp$, $zp$Dr Karimova, Course Director$zp$, $zp$Dear students,

From next month, our evening classes on Monday and Wednesday will move to Saturday morning from 9:00 to 12:00. This is because the building is being used for other events in the evenings. We understand this may be difficult for some of you. Please tell us how the change will affect you and whether you will continue with the course. We are also happy to hear any other suggestions.

Best regards, Dr Karimova, Course Director$zp$, $zp$Write an email to your friend from the course. Tell them how you feel about the change and what you plan to do. Write about 50 words.$zp$, $zp$Write an email to the course director. Explain how the change will affect you, say whether you will continue and suggest another solution. Write 120–150 words.$zp$, null, $zp$[{"text":"Explain how the change will affect you."},{"text":"Say whether you will continue."},{"text":"Suggest another solution."}]$zp$::jsonb),
($zp$m15-a-new-restaurant-invites-you-to-try-its-menu$zp$, $zp$1$zp$, 15, $zp$A new restaurant invites you to try its menu$zp$, null, $zp$A new restaurant has opened near your home. You received this email from the owner.$zp$, $zp$Warm regards, Kamol Yuldashev, Owner$zp$, $zp$Dear neighbour,

We are opening our new restaurant, Bahor, next week and would like to invite you to a free dinner on Friday at 7 p.m. to try our new menu. After the dinner, we would like your honest opinion about the food, the service and the prices. Please let us know if you can come and whether you have any special requests for the evening.

Warm regards, Kamol Yuldashev, Owner$zp$, $zp$Write an email to your friend. Invite them to come with you and tell them about the restaurant. Write about 50 words.$zp$, $zp$Write an email to the owner. Accept the invitation, mention any special requests and say what you hope the restaurant will offer. Write 120–150 words.$zp$, null, $zp$[{"text":"Accept the invitation."},{"text":"Mention any special requests."},{"text":"Say what you hope the restaurant will offer."}]$zp$::jsonb),
($zp$m16-the-library-changes-its-opening-hours$zp$, $zp$1$zp$, 16, $zp$The library changes its opening hours$zp$, null, $zp$You often study at your local library. You received this email from the library manager.$zp$, $zp$Saida Tojieva, Library Manager$zp$, $zp$Dear readers,

From next month, the library will close at 6 p.m. instead of 9 p.m. on weekdays, and it will be closed on Sundays. This is because we have fewer staff this year. We know this change may cause problems for some readers. Please tell us how it will affect you and what we could do to help readers who need the library in the evenings.

Best regards, Saida Tojieva, Library Manager$zp$, $zp$Write an email to your friend, who also studies at the library. Tell them about the change and how you feel. Write about 50 words.$zp$, $zp$Write an email to the library manager. Explain how the change will affect you and suggest ways to help readers who need the library in the evenings. Write 120–150 words.$zp$, null, $zp$[{"text":"Explain how the change will affect you."},{"text":"Suggest ways to help readers who need the library in the evenings."}]$zp$::jsonb),
($zp$m17-a-community-clean-up-day$zp$, $zp$1$zp$, 17, $zp$A community clean-up day$zp$, null, $zp$You live in a neighbourhood which is planning a clean-up day. You received this email from the organiser.$zp$, $zp$Thanks, Jahongir Mamatov, Neighbourhood Committee$zp$, $zp$Hello neighbours,

On Saturday 15 April, we are organising a clean-up day in our neighbourhood park and along the river. We need volunteers to collect rubbish, plant flowers and paint benches. Can you join us? Please tell us which job you would like to do. We would also love to hear your ideas for making the day more fun, especially for children.

Thanks, Jahongir Mamatov, Neighbourhood Committee$zp$, $zp$Write an email to your friend, who lives near you. Tell them about the clean-up day and invite them to join you. Write about 50 words.$zp$, $zp$Write an email to the organiser. Say whether you can help, which job you would like to do, and suggest ideas to make the day more fun for children. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether you can help."},{"text":"Say which job you would like to do."},{"text":"Suggest ideas to make the day more fun for children."}]$zp$::jsonb),
($zp$m18-volunteers-for-a-charity-marathon$zp$, $zp$1$zp$, 18, $zp$Volunteers for a charity marathon$zp$, null, $zp$You are on the mailing list of a local charity. You received this email from the event manager.$zp$, $zp$Nargiza Khamidova, Event Manager$zp$, $zp$Dear friends,

Our annual charity marathon will take place on 10 May, and all the money will go to the children's hospital. We need around 50 volunteers. There are three jobs: giving water to runners, helping at the finish line, and taking photos. Would you like to help? Please tell us which job you prefer and why. Any ideas to raise more money are also welcome.

Best wishes, Nargiza Khamidova, Event Manager$zp$, $zp$Write an email to your friend. Tell them about the marathon and ask them to volunteer with you. Write about 50 words.$zp$, $zp$Write an email to the event manager. Offer to volunteer, say which job you prefer and why, and suggest ways to raise more money. Write 120–150 words.$zp$, null, $zp$[{"text":"Offer to volunteer."},{"text":"Say which job you prefer and why."},{"text":"Suggest ways to raise more money."}]$zp$::jsonb),
($zp$m19-you-won-a-photography-competition$zp$, $zp$1$zp$, 19, $zp$You won a photography competition$zp$, null, $zp$You entered a photography competition. You received this email from the organiser.$zp$, $zp$Aziza Rahmonova, Competition Organiser$zp$, $zp$Dear participant,

Congratulations! Your photo has won second prize in our "My City" photography competition. The prize ceremony will be held on 3 June at the City Art Gallery. We would like you to give a short speech at the ceremony. Please tell us whether you can attend, and what you would like to say about your photo.

Best regards, Aziza Rahmonova, Competition Organiser$zp$, $zp$Write an email to your friend. Tell them the news and invite them to the ceremony. Write about 50 words.$zp$, $zp$Write an email to the organiser. Say how you feel, whether you can attend, and what you would say about your photo in your speech. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Say whether you can attend."},{"text":"Say what you would say about your photo in your speech."}]$zp$::jsonb),
($zp$m20-the-language-centre-moves-classes-online$zp$, $zp$1$zp$, 20, $zp$The language centre moves classes online$zp$, null, $zp$You study at a language centre. You received this email from the centre administrator.$zp$, $zp$Shoira Ganieva, Administrator$zp$, $zp$Dear students,

Because of heating repairs in our building, all classes will take place online for the whole of January. Lessons will be at the usual times on Zoom. We know online learning is not the same, so we would like to hear your opinion. How do you feel about this? Do you have any problems with studying online? What could teachers do to make online lessons more useful?

Kind regards, Shoira Ganieva, Administrator$zp$, $zp$Write an email to your friend from the centre. Tell them how you feel about the online lessons. Write about 50 words.$zp$, $zp$Write an email to the administrator. Say how you feel, describe any problems you might have and suggest how teachers could make online lessons more useful. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Describe any problems you might have."},{"text":"Suggest how teachers could make online lessons more useful."}]$zp$::jsonb),
($zp$m21-the-youth-science-fair$zp$, $zp$1$zp$, 21, $zp$The youth science fair$zp$, null, $zp$Your school or college is taking part in a science fair. You received this email from the organiser.$zp$, $zp$Mr Ergashev, Science Department$zp$, $zp$Dear students,

The city youth science fair will take place on 22 March. This year we are looking for students who want to present a project, and for helpers to guide visitors. Please tell us if you would like to take part and in what way. If you want to present, tell us briefly about your project and what equipment you will need.

Best wishes, Mr Ergashev, Science Department$zp$, $zp$Write an email to your friend. Tell them about the science fair and ask them to join you. Write about 50 words.$zp$, $zp$Write an email to Mr Ergashev. Say how you would like to take part, describe your project and say what equipment you need. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you would like to take part."},{"text":"Describe your project."},{"text":"Say what equipment you need."}]$zp$::jsonb),
($zp$m22-a-drone-workshop$zp$, $zp$1$zp$, 22, $zp$A drone workshop$zp$, null, $zp$You are a member of a technology club. You received this email from the club organiser.$zp$, $zp$Best, Diyorbek Abdurakhmonov, Club Organiser$zp$, $zp$Hello members,

Next month we are running a two-day drone workshop with an engineer from a local company. There are only 15 places, so we would like to know who is really interested. Please tell us why you want to join, whether you have any experience with drones, and what you would most like to learn.

Best, Diyorbek Abdurakhmonov, Club Organiser$zp$, $zp$Write an email to your friend, who is also in the club. Tell them about the workshop and why you want to join. Write about 50 words.$zp$, $zp$Write an email to the organiser. Explain why you want to join, describe your experience with drones and say what you would like to learn. Write 120–150 words.$zp$, null, $zp$[{"text":"Explain why you want to join."},{"text":"Describe your experience with drones."},{"text":"Say what you would like to learn."}]$zp$::jsonb),
($zp$m23-the-art-supply-shop-is-closing-a-branch$zp$, $zp$1$zp$, 23, $zp$The art supply shop is closing a branch$zp$, null, $zp$You often buy materials from an art supply shop. You received this email from the shop.$zp$, $zp$Colour World$zp$, $zp$Dear customer,

We are sorry to tell you that our branch on Navoi Street will close at the end of this month. Our main shop in Chilonzor will stay open, and we are starting online orders. Customers can use their loyalty card points until the end of the year. We would like to know how this change affects you and what we could do to help our customers.

Best regards, Colour World$zp$, $zp$Write an email to your friend, who also buys from the shop. Tell them about the closure and how you feel. Write about 50 words.$zp$, $zp$Write an email to the shop. Say how the closure will affect you and suggest what the shop could do to help customers. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how the closure will affect you."},{"text":"Suggest what the shop could do to help customers."}]$zp$::jsonb),
($zp$m24-the-gym-raises-its-prices$zp$, $zp$1$zp$, 24, $zp$The gym raises its prices$zp$, null, $zp$You are a member of a gym. You received this email from the gym manager.$zp$, $zp$Alisher Rakhmatov, Gym Manager$zp$, $zp$Dear members,

From 1 September, our monthly membership will rise from 250,000 to 320,000 so'm. However, the gym will now be open 24 hours a day, and all members will get one free session with a personal trainer each month. We would like your opinion. How do you feel about these changes? What other services would make the membership worth the price?

Kind regards, Alisher Rakhmatov, Gym Manager$zp$, $zp$Write an email to your friend, who goes to the same gym. Tell them about the changes and what you think about them. Write about 50 words.$zp$, $zp$Write an email to the manager. Give your opinion about the changes and suggest other services that would make the membership worth the price. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the changes."},{"text":"Suggest other services that would make the membership worth the price."}]$zp$::jsonb),
($zp$m25-the-university-canteen-changes-its-menu$zp$, $zp$1$zp$, 25, $zp$The university canteen changes its menu$zp$, null, $zp$You are a university student. You received this email from the student union.$zp$, $zp$Student Union$zp$, $zp$Dear students,

The university canteen plans to change its menu next term. There will be more healthy food, such as salads and soups, and fewer fried dishes. Because of this, prices will go up by about 10 per cent. Before the canteen makes a final decision, we want to hear your views. Do you agree with these changes? What food would you like to see on the new menu?

Best regards, Student Union$zp$, $zp$Write an email to your friend at the university. Tell them about the plan and what you think about it. Write about 50 words.$zp$, $zp$Write an email to the student union. Say whether you agree with the changes and suggest what food should be on the new menu. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether you agree with the changes."},{"text":"Suggest what food should be on the new menu."}]$zp$::jsonb),
($zp$m26-your-bus-route-is-changing$zp$, $zp$1$zp$, 26, $zp$Your bus route is changing$zp$, null, $zp$You take the bus to work or college every day. You received this email from the bus company.$zp$, $zp$Tashkent City Transport$zp$, $zp$Dear passenger,

From 1 October, bus number 45 will no longer stop at Bodomzor Street. Instead, it will take a faster route along the main road, and the trip to the city centre will be ten minutes shorter. We understand that this change may cause problems for some passengers. Please tell us how it will affect you and what we could do to help.

Kind regards, Tashkent City Transport$zp$, $zp$Write an email to your friend, who also takes bus 45. Tell them about the change and how you feel about it. Write about 50 words.$zp$, $zp$Write an email to the bus company. Explain how the change will affect you and suggest what the company could do to help passengers. Write 120–150 words.$zp$, null, $zp$[{"text":"Explain how the change will affect you."},{"text":"Suggest what the company could do to help passengers."}]$zp$::jsonb),
($zp$m27-the-football-tournament-is-postponed$zp$, $zp$1$zp$, 27, $zp$The football tournament is postponed$zp$, null, $zp$You play in a local amateur football team. You received this email from the tournament organiser.$zp$, $zp$Bahrom Usmonov, Tournament Organiser$zp$, $zp$Dear players,

Because the main football pitch needs urgent repairs, the summer tournament will be postponed from June to the middle of August. We are sorry for any problems this causes. Please tell us whether your team can still play in August. We would also like to hear your ideas on how to keep players training and active until then.

Best regards, Bahrom Usmonov, Tournament Organiser$zp$, $zp$Write an email to a friend in your team. Tell them about the news and how you feel. Write about 50 words.$zp$, $zp$Write an email to the organiser. Say how you feel about the change, whether your team can play in August, and suggest ways to keep players active. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the change."},{"text":"Say whether your team can play in August."},{"text":"Suggest ways to keep players active."}]$zp$::jsonb),
($zp$m28-the-music-festival-is-cancelled$zp$, $zp$1$zp$, 28, $zp$The music festival is cancelled$zp$, null, $zp$You bought a ticket for an outdoor music festival. You received this email from the organisers.$zp$, $zp$Summer Sounds Team$zp$, $zp$Dear festival-goer,

Because of the storm warning for this weekend, we have had to cancel the Summer Sounds festival. We are very sorry. You can choose to get a full refund, or keep your ticket for next year's festival and receive a free T-shirt. Please let us know your choice. We would also like to hear your ideas for next year's festival.

Best wishes, Summer Sounds Team$zp$, $zp$Write an email to your friend, who was going to the festival with you. Tell them how you feel and what you will do with your ticket. Write about 50 words.$zp$, $zp$Write an email to the organisers. Say how you feel, which option you choose and why, and suggest ideas for next year's festival. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Say which option you choose and why."},{"text":"Suggest ideas for next year's festival."}]$zp$::jsonb),
($zp$m29-the-museum-offers-free-entry-for-students$zp$, $zp$1$zp$, 29, $zp$The museum offers free entry for students$zp$, null, $zp$You are a student and you sometimes visit the city history museum. You received this email from the museum.$zp$, $zp$Mukhlisa Rakhimova, Events Coordinator$zp$, $zp$Dear visitor,

From next month, students will be able to visit the museum for free every Friday afternoon. We hope this will bring more young people to the museum. We are also planning special events for students on Fridays. What do you think about this idea? What kind of events would you like us to organise?

Best regards, Mukhlisa Rakhimova, Events Coordinator$zp$, $zp$Write an email to your friend. Tell them about the free entry and invite them to visit the museum with you. Write about 50 words.$zp$, $zp$Write an email to the events coordinator. Give your opinion about the idea and suggest events that would attract students. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the idea."},{"text":"Suggest events that would attract students."}]$zp$::jsonb),
($zp$m30-your-internet-provider-changes-its-plans$zp$, $zp$1$zp$, 30, $zp$Your internet provider changes its plans$zp$, null, $zp$You have an internet connection at home. You received this email from your internet provider.$zp$, $zp$FastNet Customer Service$zp$, $zp$Dear customer,

From next month, your home internet plan will change. The speed will increase from 50 to 100 Mbps, but the monthly price will also increase from 120,000 to 150,000 so'm. If you prefer, you can move to a cheaper plan with a lower speed. Please tell us which plan you would like and whether you are happy with our service.

Best regards, FastNet Customer Service$zp$, $zp$Write an email to your friend, who uses the same company. Tell them about the change and what you have decided to do. Write about 50 words.$zp$, $zp$Write an email to the internet provider. Say which plan you would like and why, and tell them whether you are happy with their service. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which plan you would like and why."},{"text":"Tell them whether you are happy with their service."}]$zp$::jsonb),
($zp$m31-your-buildings-courtyard-will-be-renovated$zp$, $zp$1$zp$, 31, $zp$Your building's courtyard will be renovated$zp$, null, $zp$You live in a block of flats. You received this email from the building manager.$zp$, $zp$Olim Toshev, Building Manager$zp$, $zp$Dear residents,

This summer we plan to renovate the courtyard of our building. The work will take about six weeks, and during this time the car park will be closed. We have money for some new things, such as a children's playground, more parking spaces, benches or trees. Please tell us how you feel about the plan and what you would most like to see in the new courtyard.

Regards, Olim Toshev, Building Manager$zp$, $zp$Write an email to your friend, who lives in the same building. Tell them about the plan and what you think about it. Write about 50 words.$zp$, $zp$Write an email to the building manager. Say how you feel about the plan and the closed car park, and explain what you would like in the new courtyard. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the plan and the closed car park."},{"text":"Explain what you would like in the new courtyard."}]$zp$::jsonb),
($zp$m32-the-summer-camp-changes-its-dates$zp$, $zp$1$zp$, 32, $zp$The summer camp changes its dates$zp$, null, $zp$You have registered for a summer language camp. You received this email from the camp director.$zp$, $zp$Feruza Mansurova, Camp Director$zp$, $zp$Dear participant,

We are sorry to inform you that our summer camp will now take place from 1 to 14 August, not in July as planned. This is because the camp buildings need extra repairs. If the new dates do not suit you, we will give you a full refund. Please tell us whether you can still come. We would also like to know which activities you are most looking forward to.

Best wishes, Feruza Mansurova, Camp Director$zp$, $zp$Write an email to your friend, who registered for the camp with you. Tell them about the change and whether you can still go. Write about 50 words.$zp$, $zp$Write an email to the camp director. Say how you feel about the change, whether you can come in August and which activities you are looking forward to. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the change."},{"text":"Say whether you can come in August."},{"text":"Say which activities you are looking forward to."}]$zp$::jsonb),
($zp$m33-the-swimming-pool-closes-for-cleaning$zp$, $zp$1$zp$, 33, $zp$The swimming pool closes for cleaning$zp$, null, $zp$You are a member of a swimming pool. You received this email from the pool manager.$zp$, $zp$Umid Sharipov, Pool Manager$zp$, $zp$Dear swimmers,

Our swimming pool will be closed for two weeks from 5 February for cleaning and repairs. During this time, members can use the pool at the Olympic Sports Complex for free, but only between 7 and 9 a.m. Please tell us whether this arrangement suits you and what else we could do for our members during the closure.

Best regards, Umid Sharipov, Pool Manager$zp$, $zp$Write an email to your friend, who also swims at the pool. Tell them about the closure and what you plan to do. Write about 50 words.$zp$, $zp$Write an email to the pool manager. Say whether the arrangement suits you and why, and suggest what else the pool could do for members. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether the arrangement suits you and why."},{"text":"Suggest what else the pool could do for members."}]$zp$::jsonb),
($zp$m34-the-chess-tournament-moves-online$zp$, $zp$1$zp$, 34, $zp$The chess tournament moves online$zp$, null, $zp$You are a member of a chess club. You received this email from the club secretary.$zp$, $zp$Ravshan Ahmedov, Club Secretary$zp$, $zp$Dear members,

Our city chess tournament on 12 November will take place online this year, because we could not book a hall. Players will play on a chess website from home. Some members have told us they prefer playing face to face. How do you feel about this change? Will you still take part? Do you have any ideas to make the online tournament fair and enjoyable?

Kind regards, Ravshan Ahmedov, Club Secretary$zp$, $zp$Write an email to your friend in the club. Tell them about the change and whether you will still play. Write about 50 words.$zp$, $zp$Write an email to the club secretary. Say how you feel about the change, whether you will take part and suggest how to make the tournament fair and enjoyable. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the change."},{"text":"Say whether you will take part."},{"text":"Suggest how to make the tournament fair and enjoyable."}]$zp$::jsonb),
($zp$m35-the-theatre-group-needs-new-actors$zp$, $zp$1$zp$, 35, $zp$The theatre group needs new actors$zp$, null, $zp$You are a member of an amateur theatre group. You received this email from the director.$zp$, $zp$Gulshan Yunusova, Director$zp$, $zp$Dear members,

We have chosen our new play for the spring: a comedy called "The Lost Key". We need actors for eight roles, and also people to help with costumes, lights and posters. Rehearsals will be on Tuesday and Thursday evenings. Please tell us whether you would like to act or help behind the stage, and why. Any ideas to attract a bigger audience are also welcome.

Best wishes, Gulshan Yunusova, Director$zp$, $zp$Write an email to your friend, who is also in the group. Tell them about the new play and what you want to do. Write about 50 words.$zp$, $zp$Write an email to the director. Say whether you want to act or help behind the stage and why, and suggest ways to attract a bigger audience. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether you want to act or help behind the stage and why."},{"text":"Suggest ways to attract a bigger audience."}]$zp$::jsonb),
($zp$m36-your-company-plans-a-team-trip$zp$, $zp$1$zp$, 36, $zp$Your company plans a team trip$zp$, null, $zp$You work for a medium-sized company. You received this email from your manager.$zp$, $zp$Dilnoza Alimova, Office Manager$zp$, $zp$Dear team,

To thank everyone for their hard work this year, the company would like to organise a one-day team trip in May. We are thinking about a trip to the mountains, a day at a lake, or a visit to Samarkand. Please tell us which option you prefer and why. We would also like to hear what activities you would enjoy on the day.

Best regards, Dilnoza Alimova, Office Manager$zp$, $zp$Write an email to a colleague who is also your friend. Tell them about the trip and which option you prefer. Write about 50 words.$zp$, $zp$Write an email to the office manager. Say which option you prefer and why, and suggest activities for the day. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which option you prefer and why."},{"text":"Suggest activities for the day."}]$zp$::jsonb),
($zp$m37-the-cafe-changes-its-loyalty-programme$zp$, $zp$1$zp$, 37, $zp$The cafe changes its loyalty programme$zp$, null, $zp$You often buy coffee at a cafe near your work or college. You received this email from the cafe.$zp$, $zp$The Bean & Leaf Team$zp$, $zp$Dear customer,

From next month, our paper loyalty cards (buy nine drinks, get the tenth free) will be replaced by a new mobile app. In the app, you will collect points and receive special offers. Unfortunately, stamps on old cards cannot be moved to the app. How do you feel about this change? Is there anything you would like to see in our new app?

Best wishes, The Bean & Leaf Team$zp$, $zp$Write an email to your friend, who also goes to the cafe. Tell them about the change and what you think. Write about 50 words.$zp$, $zp$Write an email to the cafe. Say how you feel about the change, especially the old stamps, and suggest what the app should include. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the change, especially the old stamps."},{"text":"Suggest what the app should include."}]$zp$::jsonb),
($zp$m38-the-online-learning-platform-starts-charging$zp$, $zp$1$zp$, 38, $zp$The online learning platform starts charging$zp$, null, $zp$You use a free online learning platform. You received this email from the platform.$zp$, $zp$LearnUp Team$zp$, $zp$Dear learner,

From 1 March, our courses will no longer be free. Users will pay a monthly subscription of 60,000 so'm for access to all courses and certificates. The first lesson of each course will stay free. We need this money to create better courses and pay our teachers. We would like to know what you think about this change and how we could make the subscription more attractive.

Kind regards, LearnUp Team$zp$, $zp$Write an email to your friend, who also uses the platform. Tell them about the change and what you plan to do. Write about 50 words.$zp$, $zp$Write an email to the platform. Give your opinion about the change and suggest how they could make the subscription more attractive. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the change."},{"text":"Suggest how they could make the subscription more attractive."}]$zp$::jsonb),
($zp$m39-volunteers-for-the-book-fair$zp$, $zp$1$zp$, 39, $zp$Volunteers for the book fair$zp$, null, $zp$You are a member of your city's reading club. You received this email from the book fair organiser.$zp$, $zp$Laziz Bakhromov, Volunteer Organiser$zp$, $zp$Dear readers,

The International Book Fair will take place in Tashkent from 10 to 14 September. We are looking for volunteers to welcome visitors, help at children's events and translate for foreign guests. Volunteers will receive a free book and a certificate. Please tell us which job you would like and why you would be good at it. We are also happy to hear your ideas for the children's events.

Best regards, Laziz Bakhromov, Volunteer Organiser$zp$, $zp$Write an email to your friend, who loves books. Tell them about the book fair and ask them to volunteer with you. Write about 50 words.$zp$, $zp$Write an email to the organiser. Say which job you would like and why you would be good at it, and suggest ideas for the children's events. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which job you would like."},{"text":"Say why you would be good at it."},{"text":"Suggest ideas for the children's events."}]$zp$::jsonb),
($zp$m40-a-tree-planting-day$zp$, $zp$1$zp$, 40, $zp$A tree-planting day$zp$, null, $zp$You are a member of an environmental club. You received this email from the club leader.$zp$, $zp$Thanks, Nurbek Jurayev, Club Leader$zp$, $zp$Dear members,

On 20 March we are planning to plant 500 trees along the new road near the city park. We need people to plant trees, bring water and take care of the young trees during the summer. We also need ideas on how to get more people involved, especially students. Can you help? Please tell us which job you would like to do.

Thanks, Nurbek Jurayev, Club Leader$zp$, $zp$Write an email to your friend. Tell them about the tree-planting day and invite them to join. Write about 50 words.$zp$, $zp$Write an email to the club leader. Say which job you would like to do and why, and suggest ways to get more students involved. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which job you would like to do and why."},{"text":"Suggest ways to get more students involved."}]$zp$::jsonb),
($zp$m41-the-dance-teacher-is-leaving$zp$, $zp$1$zp$, 41, $zp$The dance teacher is leaving$zp$, null, $zp$You take dance classes at a dance studio. You received this email from the studio manager.$zp$, $zp$Sevinch Holmatova, Studio Manager$zp$, $zp$Dear dancers,

We are sad to tell you that our teacher, Ms Diana, is moving abroad at the end of this month. A new teacher will start in two weeks. Because of the new teacher's timetable, classes will move from Wednesday to Friday evening. Please tell us how you feel about these changes, whether Friday suits you, and what you would like the new teacher to focus on.

Kind regards, Sevinch Holmatova, Studio Manager$zp$, $zp$Write an email to your friend, who is in the same dance class. Tell them about the news and how you feel. Write about 50 words.$zp$, $zp$Write an email to the studio manager. Say how you feel about the changes, whether Friday suits you and what the new teacher should focus on. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the changes."},{"text":"Say whether Friday suits you."},{"text":"Say what the new teacher should focus on."}]$zp$::jsonb),
($zp$m42-the-student-magazine-needs-writers$zp$, $zp$1$zp$, 42, $zp$The student magazine needs writers$zp$, null, $zp$You are a student at a university. You received this email from the editor of the student magazine.$zp$, $zp$Bekhruz Salimov, Editor$zp$, $zp$Dear students,

Our student magazine, "Campus Voice", is looking for new writers for next term. We publish articles about student life, sport, technology, travel and culture. If you would like to write for us, please tell us which topic you are interested in and what your first article would be about. We would also like to know why you want to join the team.

Best wishes, Bekhruz Salimov, Editor$zp$, $zp$Write an email to your friend, who likes writing. Tell them about the magazine and encourage them to apply. Write about 50 words.$zp$, $zp$Write an email to the editor. Say which topic you are interested in, what your first article would be about and why you want to join. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which topic you are interested in."},{"text":"Say what your first article would be about."},{"text":"Say why you want to join."}]$zp$::jsonb),
($zp$m43-the-hiking-trip-changes-its-destination$zp$, $zp$1$zp$, 43, $zp$The hiking trip changes its destination$zp$, null, $zp$You are a member of a hiking club. You received this email from the trip leader.$zp$, $zp$Mansur Aliyev, Trip Leader$zp$, $zp$Dear hikers,

Because the road to the Chimgan mountains is closed for repairs, our hiking trip on Saturday will go to Zaamin National Park instead. This is a longer journey, so the bus will leave at 5 a.m., not 7 a.m., and the price will increase by 30,000 so'm. Please tell us whether you are still coming. We would also like to hear any suggestions for the trip.

Best regards, Mansur Aliyev, Trip Leader$zp$, $zp$Write an email to your friend, who is also going on the trip. Tell them about the changes and how you feel. Write about 50 words.$zp$, $zp$Write an email to the trip leader. Say whether you are still coming, how you feel about the changes, and give some suggestions for the trip. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether you are still coming."},{"text":"Say how you feel about the changes."},{"text":"Give some suggestions for the trip."}]$zp$::jsonb),
($zp$m44-the-concert-moves-to-a-new-venue$zp$, $zp$1$zp$, 44, $zp$The concert moves to a new venue$zp$, null, $zp$You bought a ticket for a concert by a popular band. You received this email from the ticket company.$zp$, $zp$TicketGo Team$zp$, $zp$Dear ticket holder,

Because so many tickets were sold, the concert on 18 October will move from the Youth Theatre to the Humo Arena. Your ticket is still valid, but seat numbers will change. The concert will also start one hour later, at 8 p.m. If you cannot attend, you can get a full refund. Please let us know your decision and how you feel about these changes.

Best regards, TicketGo Team$zp$, $zp$Write an email to your friend, who is going to the concert with you. Tell them about the changes and how you feel. Write about 50 words.$zp$, $zp$Write an email to the ticket company. Say whether you will still attend, how you feel about the changes and what you would like the company to do. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether you will still attend."},{"text":"Say how you feel about the changes."},{"text":"Say what you would like the company to do."}]$zp$::jsonb),
($zp$m45-your-holiday-plans-have-changed$zp$, $zp$1$zp$, 45, $zp$Your holiday plans have changed$zp$, null, $zp$You booked a holiday to Istanbul with a travel agency. You received this email from the agency.$zp$, $zp$Silk Way Travel$zp$, $zp$Dear customer,

We need to inform you about some changes to your trip to Istanbul from 10 to 15 June. Your flight will now leave at 6 a.m. instead of 2 p.m. Also, your hotel is fully booked, so we have moved you to another hotel of the same class, which is 30 minutes from the city centre. If you are not happy, you can cancel without paying. Please tell us what you would like to do.

Best regards, Silk Way Travel$zp$, $zp$Write an email to your friend, who is travelling with you. Tell them about the changes and how you feel. Write about 50 words.$zp$, $zp$Write an email to the travel agency. Say how you feel about the changes and what you would like the agency to do. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the changes."},{"text":"Say what you would like the agency to do."}]$zp$::jsonb),
($zp$m46-new-rules-in-the-computer-lab$zp$, $zp$1$zp$, 46, $zp$New rules in the computer lab$zp$, null, $zp$You are a student at a college. You received this email from the head of the IT department.$zp$, $zp$Mr Valiev, Head of IT$zp$, $zp$Dear students,

From next week, there will be new rules in the computer lab. Students will need to book a computer online at least one day before. Food and drinks will not be allowed, and the lab will close at 6 p.m. instead of 8 p.m. These rules are to protect the new computers. We would like to hear what you think about them and whether you have any suggestions.

Regards, Mr Valiev, Head of IT$zp$, $zp$Write an email to your friend at the college. Tell them about the new rules and what you think about them. Write about 50 words.$zp$, $zp$Write an email to Mr Valiev. Give your opinion about the new rules and suggest changes that would help students. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the new rules."},{"text":"Suggest changes that would help students."}]$zp$::jsonb),
($zp$m47-the-office-canteen-closes-for-renovation$zp$, $zp$1$zp$, 47, $zp$The office canteen closes for renovation$zp$, null, $zp$You work in an office building with a staff canteen. You received this email from the facilities manager.$zp$, $zp$Timur Nasriddinov, Facilities Manager$zp$, $zp$Dear colleagues,

The staff canteen will be closed for renovation from 1 to 30 November. During this time, the company will give every employee a lunch voucher worth 30,000 so'm per day, which can be used at two cafes near the office. We would like to know how you feel about this arrangement and what you would like to see in the new canteen.

Best regards, Timur Nasriddinov, Facilities Manager$zp$, $zp$Write an email to a colleague who is your friend. Tell them about the closure and what you plan to do for lunch. Write about 50 words.$zp$, $zp$Write an email to the facilities manager. Say how you feel about the arrangement and what you would like in the new canteen. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the arrangement."},{"text":"Say what you would like in the new canteen."}]$zp$::jsonb),
($zp$m48-the-supermarket-stops-free-plastic-bags$zp$, $zp$1$zp$, 48, $zp$The supermarket stops free plastic bags$zp$, null, $zp$You often shop at a local supermarket. You received this email from the supermarket.$zp$, $zp$GreenMart Team$zp$, $zp$Dear customer,

From 1 January, our supermarket will no longer give free plastic bags. Customers can bring their own bags or buy a reusable bag for 5,000 so'm. We are making this change to protect the environment. We would like to know what you think about this decision and what else we could do to become more environmentally friendly.

Best wishes, GreenMart Team$zp$, $zp$Write an email to your friend, who also shops there. Tell them about the change and what you think about it. Write about 50 words.$zp$, $zp$Write an email to the supermarket. Give your opinion about the decision and suggest what else the supermarket could do to help the environment. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the decision."},{"text":"Suggest what else the supermarket could do to help the environment."}]$zp$::jsonb),
($zp$m49-plans-for-the-neighbourhood-park$zp$, $zp$1$zp$, 49, $zp$Plans for the neighbourhood park$zp$, null, $zp$There is a park near your home. You received this email from the local council.$zp$, $zp$Local Council$zp$, $zp$Dear residents,

Next year, the council will spend money on improving the neighbourhood park. We have two plans: building a skate park for young people, or creating a quiet garden with flowers, benches and a small fountain. We cannot do both. Please tell us which plan you prefer and why. Any other ideas for the park are also welcome.

Best regards, Local Council$zp$, $zp$Write an email to your friend, who lives near you. Tell them about the plans and which one you prefer. Write about 50 words.$zp$, $zp$Write an email to the council. Say which plan you prefer and why, and give any other ideas for the park. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which plan you prefer and why."},{"text":"Give any other ideas for the park."}]$zp$::jsonb),
($zp$m50-the-cooking-school-has-a-new-chef$zp$, $zp$1$zp$, 50, $zp$The cooking school has a new chef$zp$, null, $zp$You took a course at a cooking school last year. You received this email from the school.$zp$, $zp$Warm regards, Taste Academy$zp$, $zp$Dear former student,

We are happy to announce that a famous chef from Italy will join our school in spring. She will teach three new courses: Italian pasta, desserts and healthy cooking. Each course has eight lessons and costs 900,000 so'm. As one of our former students, you will get a 20 per cent discount. Please tell us which course you would like to take and why.

Warm regards, Taste Academy$zp$, $zp$Write an email to your friend, who loves cooking. Tell them about the new courses and invite them to join you. Write about 50 words.$zp$, $zp$Write an email to the cooking school. Say which course you would like to take and why, and ask any questions you have about the course. Write 120–150 words.$zp$, null, $zp$[{"text":"Say which course you would like to take and why."},{"text":"Ask any questions you have about the course."}]$zp$::jsonb),
($zp$m51-the-gardening-club-needs-a-new-place$zp$, $zp$1$zp$, 51, $zp$The gardening club needs a new place$zp$, null, $zp$You are a member of a community gardening club. You received this email from the club chairperson.$zp$, $zp$Zamira Karimova, Club Chairperson$zp$, $zp$Dear gardeners,

I have some bad news. The land where our community garden is located has been sold, and we must leave by the end of September. We are looking for a new place to grow our vegetables and flowers. Do you know of any suitable places? How do you feel about this news, and what should we do with the plants we already have?

Best wishes, Zamira Karimova, Club Chairperson$zp$, $zp$Write an email to your friend, who is also in the gardening club. Tell them about the news and how you feel. Write about 50 words.$zp$, $zp$Write an email to the chairperson. Say how you feel, suggest a new place for the garden, and give ideas about what to do with the plants. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel."},{"text":"Suggest a new place for the garden."},{"text":"Give ideas about what to do with the plants."}]$zp$::jsonb),
($zp$m52-host-families-needed-for-exchange-students$zp$, $zp$1$zp$, 52, $zp$Host families needed for exchange students$zp$, null, $zp$You live in a city that welcomes exchange students every year. You received this email from the exchange programme coordinator.$zp$, $zp$Kamron Iskandarov, Programme Coordinator$zp$, $zp$Dear residents,

In September, twenty students from Germany will come to our city for two weeks to learn about Uzbek culture. We are looking for families to host them. Host families will receive a small payment to cover food. Would you like to host a student? Please tell us about your family and home, and what you would do to help the student enjoy their stay.

Best regards, Kamron Iskandarov, Programme Coordinator$zp$, $zp$Write an email to your friend. Tell them about the programme and whether you want to take part. Write about 50 words.$zp$, $zp$Write an email to the coordinator. Offer to host a student, describe your family and home, and explain what you would do to help the student enjoy their stay. Write 120–150 words.$zp$, null, $zp$[{"text":"Offer to host a student."},{"text":"Describe your family and home."},{"text":"Explain what you would do to help the student enjoy their stay."}]$zp$::jsonb),
($zp$m53-sports-day-moves-to-saturday$zp$, $zp$1$zp$, 53, $zp$Sports day moves to Saturday$zp$, null, $zp$You are a student at a college. You received this email from the PE department.$zp$, $zp$Mr Tursunov, PE Department$zp$, $zp$Dear students,

This year our college sports day will take place on Saturday 14 May instead of a weekday, because the sports ground is booked during the week. Families and friends are welcome to come and watch. We would like to know if you can still take part, which events you would like to compete in, and any ideas to make the day more enjoyable.

Best regards, Mr Tursunov, PE Department$zp$, $zp$Write an email to your friend at the college. Tell them about the change and which events you want to do. Write about 50 words.$zp$, $zp$Write an email to Mr Tursunov. Say whether you can take part, which events you would like to compete in and suggest ideas to make the day more enjoyable. Write 120–150 words.$zp$, null, $zp$[{"text":"Say whether you can take part."},{"text":"Say which events you would like to compete in."},{"text":"Suggest ideas to make the day more enjoyable."}]$zp$::jsonb),
($zp$m54-new-booking-system-for-tennis-courts$zp$, $zp$1$zp$, 54, $zp$New booking system for tennis courts$zp$, null, $zp$You play tennis at your city's public tennis courts. You received this email from the sports centre.$zp$, $zp$City Sports Centre$zp$, $zp$Dear players,

From next month, all tennis courts must be booked through our new mobile app. Each booking will cost 20,000 so'm per hour, but players under 18 will play for free. Courts can be booked up to one week in advance. We would like to know what you think about the new system and whether you have any suggestions.

Regards, City Sports Centre$zp$, $zp$Write an email to your friend, who plays tennis with you. Tell them about the new system and what you think about it. Write about 50 words.$zp$, $zp$Write an email to the sports centre. Give your opinion about the new booking system and the price, and make suggestions. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the new booking system and the price."},{"text":"Make suggestions."}]$zp$::jsonb),
($zp$m55-the-language-exchange-club-meets-less-often$zp$, $zp$1$zp$, 55, $zp$The language exchange club meets less often$zp$, null, $zp$You are a member of a language exchange club. You received this email from the club organiser.$zp$, $zp$Best, Nikita Lee, Club Organiser$zp$, $zp$Hello everyone,

Because fewer people have been coming to our weekly meetings, we have decided to meet only once a month from next term. Each meeting will be longer, from 3 to 7 p.m. on the first Sunday of the month. We would like to know how you feel about this change and what we could do to bring more members back.

Best, Nikita Lee, Club Organiser$zp$, $zp$Write an email to your friend, who is also in the club. Tell them about the change and how you feel. Write about 50 words.$zp$, $zp$Write an email to the club organiser. Say how you feel about the change and suggest ways to bring more members back. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you feel about the change."},{"text":"Suggest ways to bring more members back."}]$zp$::jsonb),
($zp$m56-volunteer-guides-for-the-film-festival$zp$, $zp$1$zp$, 56, $zp$Volunteer guides for the film festival$zp$, null, $zp$You love films and live in a city that has an international film festival. You received this email from the festival organisers.$zp$, $zp$Festival Volunteer Team$zp$, $zp$Dear film fans,

The Tashkent International Film Festival will take place from 2 to 8 October. We are looking for volunteers to help foreign guests, guide visitors around the cinemas and work at the information desk. Volunteers will get free tickets to two films. Please tell us why you would like to volunteer, which job you prefer and what languages you speak.

Best regards, Festival Volunteer Team$zp$, $zp$Write an email to your friend, who also loves films. Tell them about the volunteer jobs and encourage them to apply. Write about 50 words.$zp$, $zp$Write an email to the festival organisers. Explain why you want to volunteer, which job you prefer and what languages you speak. Write 120–150 words.$zp$, null, $zp$[{"text":"Explain why you want to volunteer."},{"text":"Explain which job you prefer."},{"text":"Explain what languages you speak."}]$zp$::jsonb),
($zp$m57-new-rules-at-the-study-centre$zp$, $zp$1$zp$, 57, $zp$New rules at the study centre$zp$, null, $zp$You often study at a paid study centre in your city. You received this email from the centre.$zp$, $zp$FocusHub Team$zp$, $zp$Dear members,

From next month, our study centre will have two zones: a silent zone, where phones and talking are not allowed, and a group zone for team work. The monthly membership price will rise from 150,000 to 180,000 so'm, but members will get free coffee and printing. Please tell us what you think about these changes and if you have any other ideas.

Best regards, FocusHub Team$zp$, $zp$Write an email to your friend, who also studies there. Tell them about the changes and what you think about them. Write about 50 words.$zp$, $zp$Write an email to the study centre. Give your opinion about the changes and suggest other improvements. Write 120–150 words.$zp$, null, $zp$[{"text":"Give your opinion about the changes."},{"text":"Suggest other improvements."}]$zp$::jsonb),
($zp$m58-a-bake-sale-for-the-school-library$zp$, $zp$1$zp$, 58, $zp$A bake sale for the school library$zp$, null, $zp$You are a student at a school. You received this email from the school librarian.$zp$, $zp$Mrs Yakubova, School Librarian$zp$, $zp$Dear students,

Our library needs new books, so we are organising a bake sale on Friday 25 April. All the money will be used to buy books. We need students to bake cakes and biscuits, help sell them and make posters. How would you like to help? We would also love to hear your ideas for raising more money and which books the library should buy.

Thank you, Mrs Yakubova, School Librarian$zp$, $zp$Write an email to your friend at school. Tell them about the bake sale and ask them to help with you. Write about 50 words.$zp$, $zp$Write an email to the librarian. Say how you would like to help, suggest ideas for raising more money and which books the library should buy. Write 120–150 words.$zp$, null, $zp$[{"text":"Say how you would like to help."},{"text":"Suggest ideas for raising more money."},{"text":"Suggest which books the library should buy."}]$zp$::jsonb),
($zp$m59-fewer-parking-spaces-at-work$zp$, $zp$1$zp$, 59, $zp$Fewer parking spaces at work$zp$, null, $zp$You work in an office. You received this email from the company director.$zp$, $zp$Rustam Ahmedov, Company Director$zp$, $zp$Dear staff,

Because the company is building a new office block, half of our car park will close from 1 March. There will be fewer parking spaces, so we are asking staff to come to work by public transport, bicycle or shared cars when possible. We would like to know how this change will affect you and what the company could do to help.

Best regards, Rustam Ahmedov, Company Director$zp$, $zp$Write an email to a colleague who is your friend. Tell them about the change and how you will get to work. Write about 50 words.$zp$, $zp$Write an email to the director. Explain how the change will affect you and suggest what the company could do to help staff. Write 120–150 words.$zp$, null, $zp$[{"text":"Explain how the change will affect you."},{"text":"Suggest what the company could do to help staff."}]$zp$::jsonb),
($zp$m60-the-radio-station-plans-a-new-morning-show$zp$, $zp$1$zp$, 60, $zp$The radio station plans a new morning show$zp$, null, $zp$You listen to a local radio station every morning. You received this email from the station.$zp$, $zp$Radio Navo Team$zp$, $zp$Dear listener,

Next month, we are launching a new morning show from 7 to 10 a.m. We want it to be the perfect start to your day. We would like to know what you usually do while listening to our station in the morning, and what you would like to hear on the new show, for example music, news, traffic information or interviews.

Best wishes, Radio Navo Team$zp$, $zp$Write an email to your friend, who also listens to the station. Tell them about the new show and what you hope it will include. Write about 50 words.$zp$, $zp$Write an email to the radio station. Say when and how you listen in the morning and what you would like to hear on the new show. Write 120–150 words.$zp$, null, $zp$[{"text":"Say when and how you listen in the morning."},{"text":"Say what you would like to hear on the new show."}]$zp$::jsonb),
($zp$q01-big-city-or-small-town$zp$, $zp$2$zp$, 1, $zp$Big city or small town?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about where young people should live. Read the post and write your reply.$zp$, null, $zp$Many young people move to big cities because they think life there offers more opportunities. Others say small towns give a better quality of life. Where is it better for young people to live, and why?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q02-studying-alone-or-in-a-group$zp$, $zp$2$zp$, 2, $zp$Studying alone or in a group?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum for students. Read the post and write your reply.$zp$, null, $zp$Some students say they learn best when they study alone. Others prefer to study in a group with friends. Which way of studying do you think is more effective, and why?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q03-learning-languages-online-or-in-a-classroom$zp$, $zp$2$zp$, 3, $zp$Learning languages online or in a classroom?$zp$, $zp$article$zp$, $zp$Your college magazine has asked students to write articles on this topic.$zp$, null, $zp$More and more people are learning foreign languages through online courses and apps instead of going to classes. Is online learning as effective as learning in a classroom with a teacher?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q04-learning-new-words$zp$, $zp$2$zp$, 4, $zp$Learning new words$zp$, $zp$blog$zp$, $zp$You have a blog about learning English. Your readers have asked you to write about this question.$zp$, null, $zp$Some learners write long lists of words and memorise them. Others say it is better to learn new words by reading, listening and using them in context. Which method do you think is better?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q05-paper-books-or-e-books$zp$, $zp$2$zp$, 5, $zp$Paper books or e-books?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about reading habits. Read the post and write your reply.$zp$, null, $zp$E-books are cheaper, lighter and easier to buy than paper books. Some people say paper books will soon disappear. Do you prefer reading paper books or e-books, and do you think paper books have a future?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q06-is-homework-necessary$zp$, $zp$2$zp$, 6, $zp$Is homework necessary?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum about education. Read the post and write your reply.$zp$, null, $zp$Some people believe that homework is an important part of learning. Others think children already spend enough time at school and should have free time in the evenings. Should schools give homework, and why?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q07-school-uniforms$zp$, $zp$2$zp$, 7, $zp$School uniforms$zp$, $zp$article$zp$, $zp$An English-language website for teenagers is collecting articles on this topic.$zp$, null, $zp$In many countries, students have to wear a school uniform. Some people think uniforms are a good idea, while others believe students should be free to choose their own clothes. What is your opinion?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q08-films-with-subtitles-or-dubbed-films$zp$, $zp$2$zp$, 8, $zp$Films with subtitles or dubbed films?$zp$, $zp$blog$zp$, $zp$You write a blog about films. Your readers have asked for your opinion on this question.$zp$, null, $zp$Some people prefer to watch foreign films in their own language. Others say it is better to watch them in the original language with subtitles. Which do you prefer, and why?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q09-smartphones-and-young-people$zp$, $zp$2$zp$, 9, $zp$Smartphones and young people$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$Almost every teenager has a smartphone today. Some people say smartphones help young people learn and stay connected. Others believe they cause more harm than good. What do you think?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q10-part-time-jobs-for-teenagers$zp$, $zp$2$zp$, 10, $zp$Part-time jobs for teenagers$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum for students. Read the post and write your reply.$zp$, null, $zp$Some teenagers have part-time jobs while they are still at school. Some people think this teaches them useful skills. Others think it takes time away from their studies. Should teenagers have part-time jobs?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q11-eating-out-or-cooking-at-home$zp$, $zp$2$zp$, 11, $zp$Eating out or cooking at home?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about lifestyle. Read the post and write your reply.$zp$, null, $zp$These days, many young people eat in cafes or order food delivery instead of cooking at home. Some say this saves time. Others think it is unhealthy and expensive. What is your opinion?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q12-travelling-alone-or-with-friends$zp$, $zp$2$zp$, 12, $zp$Travelling alone or with friends?$zp$, $zp$blog$zp$, $zp$You write a travel blog. Your readers have asked you this question.$zp$, null, $zp$Some people love travelling alone because it gives them freedom. Others say travelling with friends or family is safer and more fun. Which do you prefer, and why?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q13-should-young-people-do-community-service$zp$, $zp$2$zp$, 13, $zp$Should young people do community service?$zp$, $zp$article$zp$, $zp$Your local English-language newspaper is collecting articles from readers on this topic.$zp$, null, $zp$Some people believe that all young people should spend a few hours each week doing unpaid work in their community, for example helping elderly people or cleaning parks. Do you agree?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q14-is-space-exploration-worth-the-cost$zp$, $zp$2$zp$, 14, $zp$Is space exploration worth the cost?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about science. Read the post and write your reply.$zp$, null, $zp$Governments spend billions of dollars on space exploration every year. Some people think this money should be used to solve problems on Earth, such as poverty and climate change. What do you think?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q15-does-handwriting-still-matter$zp$, $zp$2$zp$, 15, $zp$Does handwriting still matter?$zp$, $zp$article$zp$, $zp$An education website has invited readers to write articles on this topic.$zp$, null, $zp$Today, most people type on computers and phones instead of writing by hand. Some schools are spending less time teaching handwriting. Is it still important for children to learn to write well by hand?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q16-a-four-day-working-week$zp$, $zp$2$zp$, 16, $zp$A four-day working week$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about work. Read the post and write your reply.$zp$, null, $zp$Some companies are now trying a four-day working week, where employees work fewer days but receive the same salary. Do you think this is a good idea? Would it work in your country?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q17-are-traditional-celebrations-losing-their-meanin$zp$, $zp$2$zp$, 17, $zp$Are traditional celebrations losing their meaning?$zp$, $zp$blog$zp$, $zp$You write a blog about culture and society. Your readers have asked you this question.$zp$, null, $zp$Some people say that national holidays and traditional celebrations are becoming too commercial. People now focus more on shopping and gifts than on the real meaning of these days. Do you agree?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q18-studying-in-the-morning-or-at-night$zp$, $zp$2$zp$, 18, $zp$Studying in the morning or at night?$zp$, $zp$blog$zp$, $zp$You have a blog about study tips for students. Your readers have asked you this question.$zp$, null, $zp$Some students say they study best early in the morning. Others prefer to study late at night when everything is quiet. When do you think is the best time to study, and why?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q19-social-media-and-friendship$zp$, $zp$2$zp$, 19, $zp$Social media and friendship$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$Social media allows us to stay in touch with hundreds of people. But some people say online friendships are not real and that social media makes people lonelier. What is your opinion?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q20-is-a-university-degree-necessary-for-success$zp$, $zp$2$zp$, 20, $zp$Is a university degree necessary for success?$zp$, $zp$article$zp$, $zp$An English-language magazine for young people has asked readers to write articles on this topic.$zp$, null, $zp$Some people believe that a university degree is the key to a successful career. Others say that skills and experience are more important, and many successful people never went to university. What do you think?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q21-working-from-home-or-in-an-office$zp$, $zp$2$zp$, 21, $zp$Working from home or in an office?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about work. Read the post and write your reply.$zp$, null, $zp$Since the pandemic, many companies let their employees work from home. Some workers love it, but others miss the office. Is it better to work from home or in an office?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q22-should-schools-teach-two-foreign-languages$zp$, $zp$2$zp$, 22, $zp$Should schools teach two foreign languages?$zp$, $zp$article$zp$, $zp$An education website is asking readers to write articles on this question.$zp$, null, $zp$In many schools, students learn only one foreign language. Some people think all students should learn at least two foreign languages at school. Others say one is enough. What is your view?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q23-students-and-ai-tools$zp$, $zp$2$zp$, 23, $zp$Students and AI tools$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum for students. Read the post and write your reply.$zp$, null, $zp$Many students now use AI tools to help with their homework and essays. Some teachers think this is cheating. Others say AI is a useful learning tool. What is your opinion?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q24-cheap-fashion$zp$, $zp$2$zp$, 24, $zp$Cheap fashion$zp$, $zp$blog$zp$, $zp$You have a blog about lifestyle and shopping. Your readers have asked you this question.$zp$, null, $zp$Clothes are cheaper than ever, and many people buy new clothes every month. Some say this is bad for the environment and for workers in factories. Should we buy fewer clothes?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q25-cars-in-city-centres$zp$, $zp$2$zp$, 25, $zp$Cars in city centres$zp$, $zp$article$zp$, $zp$Your city's English-language website is publishing readers' articles on this topic.$zp$, null, $zp$Some cities have banned private cars from their centres to reduce traffic and pollution. Other people say this makes life difficult for drivers and businesses. Should cars be banned from city centres?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q26-celebrities-as-role-models$zp$, $zp$2$zp$, 26, $zp$Celebrities as role models$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$Many young people follow famous singers, athletes and influencers on social media and want to be like them. Are celebrities good role models for young people?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q27-is-tourism-good-for-local-communities$zp$, $zp$2$zp$, 27, $zp$Is tourism good for local communities?$zp$, $zp$article$zp$, $zp$A travel magazine has invited readers to write articles on this topic.$zp$, null, $zp$Tourism brings money and jobs to many places. However, some people say that too many tourists damage the environment and change local life. Is tourism good or bad for local communities?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q28-should-schools-teach-cooking$zp$, $zp$2$zp$, 28, $zp$Should schools teach cooking?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum about education. Read the post and write your reply.$zp$, null, $zp$Many young people leave school without knowing how to cook a simple meal. Some people think cooking should be a compulsory subject in schools. Do you agree?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q29-taking-a-gap-year$zp$, $zp$2$zp$, 29, $zp$Taking a gap year$zp$, $zp$blog$zp$, $zp$You have a blog for students who are finishing school. Your readers have asked you this question.$zp$, null, $zp$Some students take a year off between school and university to work, travel or volunteer. Is a gap year a good idea, or is it better to go straight to university?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q30-do-printed-newspapers-have-a-future$zp$, $zp$2$zp$, 30, $zp$Do printed newspapers have a future?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about the media. Read the post and write your reply.$zp$, null, $zp$Fewer and fewer people buy printed newspapers. Most people now read the news on their phones. Do you think printed newspapers will disappear in the future? Is this a problem?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q31-are-video-games-harmful-or-helpful$zp$, $zp$2$zp$, 31, $zp$Are video games harmful or helpful?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$Many young people spend several hours a day playing video games. Some parents think games are a waste of time and can be harmful. Others say games can develop useful skills. What do you think?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q32-money-or-job-satisfaction$zp$, $zp$2$zp$, 32, $zp$Money or job satisfaction?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum about careers. Read the post and write your reply.$zp$, null, $zp$When choosing a job, some people think a high salary is the most important thing. Others believe it is more important to enjoy your work, even if the pay is lower. What is more important to you?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q33-living-with-parents-after-university$zp$, $zp$2$zp$, 33, $zp$Living with parents after university$zp$, $zp$blog$zp$, $zp$You have a blog for young adults. Your readers have asked you this question.$zp$, null, $zp$In some countries, young people leave their parents' home as soon as they finish school. In others, they live with their families until they get married. Is it better for young adults to live independently or with their parents?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q34-a-world-without-cash$zp$, $zp$2$zp$, 34, $zp$A world without cash?$zp$, $zp$article$zp$, $zp$An English-language magazine is collecting articles from readers on this topic.$zp$, null, $zp$More and more people pay with cards and mobile apps, and some shops no longer accept cash. Some people think cash will soon disappear completely. Would a world without cash be a good thing?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q35-should-zoos-exist$zp$, $zp$2$zp$, 35, $zp$Should zoos exist?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about animals. Read the post and write your reply.$zp$, null, $zp$Some people believe zoos are important for education and for protecting endangered animals. Others think it is cruel to keep wild animals in cages. Should zoos exist in the modern world?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q36-advertising-for-children$zp$, $zp$2$zp$, 36, $zp$Advertising for children$zp$, $zp$article$zp$, $zp$An education website has invited parents and students to write articles on this topic.$zp$, null, $zp$Children see hundreds of adverts every week on TV, YouTube and social media. Some people think advertising aimed at children should be banned. Do you agree?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q37-should-sport-be-compulsory-at-school$zp$, $zp$2$zp$, 37, $zp$Should sport be compulsory at school?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum about education. Read the post and write your reply.$zp$, null, $zp$In many schools, physical education is compulsory for all students. Some students say they should be able to choose whether to do sport or not. Should sport be compulsory at school?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q38-online-shopping-or-local-shops$zp$, $zp$2$zp$, 38, $zp$Online shopping or local shops?$zp$, $zp$blog$zp$, $zp$You write a blog about everyday life. Your readers have asked you this question.$zp$, null, $zp$More people now buy everything online, from clothes to food. Some people worry that local shops and markets will disappear. Do you prefer shopping online or in local shops, and why?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q39-why-study-history$zp$, $zp$2$zp$, 39, $zp$Why study history?$zp$, $zp$article$zp$, $zp$Your college magazine has asked students to write articles on this question.$zp$, null, $zp$Some students think that history is a boring subject and that it is more useful to study modern subjects like IT and business. Is it still important to learn history at school?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q40-older-people-and-technology$zp$, $zp$2$zp$, 40, $zp$Older people and technology$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$Many older people find it difficult to use smartphones, online banking and other new technology. Some say they should make the effort to learn. Others say companies and governments should do more to help them. What do you think?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q41-should-museums-be-free$zp$, $zp$2$zp$, 41, $zp$Should museums be free?$zp$, $zp$article$zp$, $zp$A culture website is collecting articles from readers on this topic.$zp$, null, $zp$In some countries, entry to museums and galleries is free. In others, visitors have to buy a ticket. Should museums be free for everyone, or is it fair to charge visitors?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q42-keeping-traditional-crafts-alive$zp$, $zp$2$zp$, 42, $zp$Keeping traditional crafts alive$zp$, $zp$blog$zp$, $zp$You write a blog about culture. Your readers have asked you this question.$zp$, null, $zp$Traditional crafts like pottery, embroidery and carpet-making are disappearing because young people are not interested in learning them. Is it important to keep these crafts alive? What can be done?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q43-banning-single-use-plastic$zp$, $zp$2$zp$, 43, $zp$Banning single-use plastic$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about the environment. Read the post and write your reply.$zp$, null, $zp$Some countries have banned single-use plastic items such as bags, straws and cups. Others say these bans are inconvenient and do not really help the environment. Should single-use plastic be banned?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q44-are-exams-and-grades-necessary$zp$, $zp$2$zp$, 44, $zp$Are exams and grades necessary?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum about education. Read the post and write your reply.$zp$, null, $zp$Some people believe that exams and grades make students work harder. Others think they create too much stress and competition, and that schools should find other ways to measure progress. What do you think?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q45-should-students-choose-their-own-subjects$zp$, $zp$2$zp$, 45, $zp$Should students choose their own subjects?$zp$, $zp$article$zp$, $zp$An education magazine has asked readers to write articles on this question.$zp$, null, $zp$In many schools, students must study the same subjects until the end of school. Some people think older students should be allowed to choose the subjects they want to study. Do you agree?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q46-volunteering-abroad$zp$, $zp$2$zp$, 46, $zp$Volunteering abroad$zp$, $zp$blog$zp$, $zp$You write a blog for young travellers. Your readers have asked you this question.$zp$, null, $zp$Many young people travel to other countries to do volunteer work, for example building schools or teaching children. Some say this is a wonderful experience. Others think it does more good for the volunteers than for local people. What is your view?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q47-gym-or-outdoor-exercise$zp$, $zp$2$zp$, 47, $zp$Gym or outdoor exercise?$zp$, $zp$blog$zp$, $zp$You have a blog about health and fitness. Your readers have asked you this question.$zp$, null, $zp$Some people prefer to exercise in a gym, while others like running, cycling or doing sport outdoors. Which do you think is better, and why?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q48-renting-or-buying-a-home$zp$, $zp$2$zp$, 48, $zp$Renting or buying a home?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$In some countries, most young people rent their homes. In others, people believe it is very important to buy their own house or flat as soon as possible. Is it better to rent or to buy a home?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q49-should-public-transport-be-free$zp$, $zp$2$zp$, 49, $zp$Should public transport be free?$zp$, $zp$article$zp$, $zp$Your city's English-language newspaper is collecting articles on this topic.$zp$, null, $zp$Some cities have made public transport completely free to reduce traffic and pollution. Others say this is too expensive for the city. Should public transport be free?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q50-should-governments-control-what-we-eat$zp$, $zp$2$zp$, 50, $zp$Should governments control what we eat?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about health. Read the post and write your reply.$zp$, null, $zp$Some governments have introduced special taxes on sugary drinks and junk food to make people eat more healthily. Others think what people eat is a personal choice. Should governments try to control people's diets?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q51-is-reading-fiction-a-waste-of-time$zp$, $zp$2$zp$, 51, $zp$Is reading fiction a waste of time?$zp$, $zp$blog$zp$, $zp$You have a blog about books. Your readers have asked you this question.$zp$, null, $zp$Some people say that reading novels is a waste of time and that it is better to read non-fiction, such as books about science, business or self-improvement. Do you agree?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q52-pets-in-flats$zp$, $zp$2$zp$, 52, $zp$Pets in flats$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$More and more people living in flats in big cities keep dogs and cats. Some neighbours complain about noise and dirt. Others say pets make people happier. Should people be allowed to keep pets in flats?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q53-studying-abroad-or-at-home$zp$, $zp$2$zp$, 53, $zp$Studying abroad or at home?$zp$, $zp$article$zp$, $zp$An education website is collecting articles from students on this topic.$zp$, null, $zp$Many young people dream of studying at a university in another country. Others believe it is better to study in their own country. What are the advantages and disadvantages of studying abroad, and what would you choose?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q54-is-failure-important$zp$, $zp$2$zp$, 54, $zp$Is failure important?$zp$, $zp$blog$zp$, $zp$You write a blog about personal development. Your readers have asked you this question.$zp$, null, $zp$Many people are afraid of making mistakes and failing. Others say that failure is an important part of success. Do you think failure can be useful?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q55-can-online-videos-replace-teachers$zp$, $zp$2$zp$, 55, $zp$Can online videos replace teachers?$zp$, $zp$forum$zp$, $zp$You are taking part in an online forum about education. Read the post and write your reply.$zp$, null, $zp$Today, students can find free video lessons on almost any subject on YouTube and other websites. Some people think that in the future, online videos will replace teachers. Do you agree?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q56-do-top-athletes-earn-too-much$zp$, $zp$2$zp$, 56, $zp$Do top athletes earn too much?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion about sport. Read the post and write your reply.$zp$, null, $zp$Some football players earn millions of dollars a year, while nurses and teachers earn much less. Some people think this is unfair. Do top athletes earn too much money?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q57-should-young-children-have-smartphones$zp$, $zp$2$zp$, 57, $zp$Should young children have smartphones?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion for parents and teachers. Read the post and write your reply.$zp$, null, $zp$Many children now get their first smartphone at the age of eight or nine. Some parents think this helps them stay safe and connected. Others think children under twelve should not have smartphones. What do you think?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q58-why-are-hobbies-important$zp$, $zp$2$zp$, 58, $zp$Why are hobbies important?$zp$, $zp$blog$zp$, $zp$You have a blog about lifestyle and wellbeing. Your readers have asked you this question.$zp$, null, $zp$Many people say they are too busy with work or study to have a hobby. Is it important to have a hobby, even when life is very busy? Why?$zp$, null, null, $zp$Write a blog post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q59-many-friends-or-a-few-close-friends$zp$, $zp$2$zp$, 59, $zp$Many friends or a few close friends?$zp$, $zp$forum$zp$, $zp$You are taking part in an online discussion. Read the post and write your reply.$zp$, null, $zp$Some people like to have a large group of friends. Others prefer to have just a few close friends. Which do you think is better, and why?$zp$, null, null, $zp$Write a forum post of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb),
($zp$q60-should-schools-teach-money-management$zp$, $zp$2$zp$, 60, $zp$Should schools teach money management?$zp$, $zp$article$zp$, $zp$An education magazine is collecting articles from readers on this topic.$zp$, null, $zp$Many young people finish school without knowing how to manage money, for example how to make a budget, save or avoid debt. Should schools teach financial skills as a compulsory subject?$zp$, null, null, $zp$Write an article of 180–200 words. Give your opinion with reasons and examples.$zp$, $zp$[]$zp$::jsonb)
on conflict (id) do update set grp = excluded.grp, n = excluded.n, title = excluded.title, genre = excluded.genre, intro = excluded.intro,
  from_name = excluded.from_name, input = excluded.input, task11 = excluded.task11, task12 = excluded.task12,
  instruction = excluded.instruction, points = excluded.points;

insert into public.writing_samples (task_id, part, level, body, words) values
($zp$m01-the-fitness-club-closes-for-a-month$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sardor,

Did you get the email from the club? I'm a bit sad because I go there four times a week. But new machines are good news! Next month I'll go running in the park every morning. Do you want to join me? We can start on Monday.

See you,

Aziz$zp$, 52),
($zp$m01-the-fitness-club-closes-for-a-month$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sardor,

Have you seen the club's email? I'm gutted, to be honest, as I'd just got into a good routine. Still, if they finally replace those ancient treadmills, it'll be worth the wait. In the meantime, I'm planning to run along the canal before work. Fancy joining me?

Cheers,

Aziz$zp$, 51),
($zp$m01-the-fitness-club-closes-for-a-month$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Collins,

I am writing about your email on the club's closure next month. I understand that repairs are necessary, but I am a little disappointed because I exercise at the club almost every day.

I am glad that you are buying new equipment. In my opinion, the club needs more treadmills, because there are only four and people often have to wait. It would also be nice to have a few rowing machines.

During the closure, the club could organise free outdoor training in the park two or three times a week. Another idea is to share short online workout videos with members. This would help us stay fit until the club opens again.

Thank you for not charging us for that month.

Yours sincerely,

Dilnoza Rakhimova$zp$, 129),
($zp$m01-the-fitness-club-closes-for-a-month$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Collins,

Thank you for letting members know about next month's closure in good time. While I appreciate that the changing rooms are long overdue for repair, I must admit the timing is frustrating, as many of us are preparing for the spring running season.

As for new equipment, I would strongly recommend additional treadmills and a proper stretching area. At peak hours, members regularly queue for machines, which discourages people from coming at all.

To keep members engaged during the closure, perhaps the club could arrange group sessions in the nearby park, led by your trainers. Alternatively, a temporary agreement with another gym would allow regular members to continue training. Either option would show that the club values our loyalty.

I look forward to seeing the improvements.

Yours sincerely,

Dilnoza Rakhimova$zp$, 133),
($zp$m02-the-film-club-needs-a-new-place-to-meet$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Jasur,

Did you read Nodira's email? It's a pity about the hall, but new seats will be great. I prefer the cafe meetings because watching films online at home is boring. After the film we can talk and drink coffee together. What do you think?

See you soon,

Bekzod$zp$, 50),
($zp$m02-the-film-club-needs-a-new-place-to-meet$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Jasur,

So the hall's shutting for a month! I'm not too bothered, to be honest, since those seats were falling apart. I'd vote for the cafe, though. Half the fun is arguing about the film afterwards, and that just doesn't work on a video call. Are you voting the same way?

Bekzod$zp$, 53),
($zp$m02-the-film-club-needs-a-new-place-to-meet$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Usmonova,

Thank you for your email about the cinema hall. I am sorry that we cannot use it for a month, but I understand that the seats and the sound system are very old.

I would prefer to meet in the cafe. Watching a film together on a big screen is more interesting than watching it alone on a laptop. Also, after the film we can discuss it face to face, which is the best part of our club. However, the cafe should have a projector and a quiet room.

For the reopening night, I suggest the film "The Intouchables". It is funny and warm, and it is about friendship, so everyone will enjoy it.

I hope my ideas are useful.

Yours sincerely,

Bekzod Tursunov$zp$, 127),
($zp$m02-the-film-club-needs-a-new-place-to-meet$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Usmonova,

I was sorry to hear that the hall will be closed, although new seats and a better sound system are certainly welcome news.

Of the two options, I would strongly favour meeting in the cafe. Online screenings tend to suffer from poor connections, and members often drift away halfway through. More importantly, the discussion after each film is what makes our club special, and that simply works better in person. If the cafe could reserve a back room with a projector, I believe attendance would stay high.

As for the reopening night, may I suggest "Cinema Paradiso"? Since it is a film about the magic of going to the cinema, it would be a fitting way to celebrate our renovated hall.

Thank you for asking for our views.

Yours sincerely,

Bekzod Tursunov$zp$, 135),
($zp$m03-volunteer-training-is-delayed$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Kamola,

Hope you're well! Bad news, the volunteer training is now on 20 May. I'm a bit disappointed because I really wanted to start helping the children. But it gives us more time to prepare. Maybe we can visit the centre together next week and meet the staff?

Love,

Madina$zp$, 51),
($zp$m03-volunteer-training-is-delayed$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Kamola,

Have you heard? Our training's been pushed back to 20 May. I was really looking forward to finally getting started, so it's a bit of a letdown. On the bright side, we could use the extra time to read up on working with kids. Shall we meet up and plan?

Madina$zp$, 53),
($zp$m03-volunteer-training-is-delayed$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Aliev,

Thank you for letting us know about the change. I hope the trainer gets better soon. To be honest, I feel a little disappointed, because I was ready to start working with the children this month.

The new date, 20 May, is fine for me. I am free on Saturdays, so I will definitely come.

I would like the training to cover a few topics. First, how to play and talk with children of different ages. Second, what to do if a child is upset or gets hurt, because some basic first aid would be very useful. Finally, it would be helpful to know the rules of the centre before we start.

I look forward to the training.

Yours sincerely,

Madina Yusupova$zp$, 125),
($zp$m03-volunteer-training-is-delayed$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Aliev,

Thank you for informing us about the postponement, and please pass on my best wishes to the trainer. Although I was eager to begin, I fully understand that the session could not go ahead without proper guidance.

I am pleased to confirm that 20 May suits me perfectly.

Regarding the content, I would suggest three areas. Firstly, practical advice on keeping children of different ages engaged would be invaluable, since most of us have little experience. Secondly, basic first-aid training should be included, as accidents are bound to happen during play. Finally, a short session on safety rules would help us understand what is and is not appropriate when working with young children.

I look forward to seeing you on the 20th.

Yours sincerely,

Madina Yusupova$zp$, 129),
($zp$m04-the-robotics-club-trip-is-cancelled$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Timur,

Did you hear that the trip is cancelled? I'm really upset because I wanted to see the new robots. I'm going to keep my place for next month, because I don't want to miss the exhibition. What about you? Will you take your money back?

Talk soon,

Ulugbek$zp$, 50),
($zp$m04-the-robotics-club-trip-is-cancelled$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Timur,

Can you believe they cancelled the trip because of one missing driver? I was so annoyed when I read it. Anyway, I'm holding on to my place for next month rather than taking the refund. Hopefully they'll have sorted the transport by then. What are you going to do?

Ulugbek$zp$, 52),
($zp$m04-the-robotics-club-trip-is-cancelled$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Sobirov,

Thank you for your email. I was very disappointed when I read that the trip was cancelled, because I was excited about seeing the robots. However, I know it is not your fault.

I would like to keep my place for the trip next month. The exhibition is the main reason I joined the club, and I don't want to miss it. Please make sure that the next bus company is more reliable.

For Friday, I have an idea. We could meet in the club room and build a simple robot in small teams. At the end, each team could show their robot to everyone. It would be fun, and we would still learn something new.

I hope you like my idea.

Best regards,

Ulugbek Nazarov$zp$, 129),
($zp$m04-the-robotics-club-trip-is-cancelled$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Sobirov,

I was sorry to learn that our trip has been cancelled. Having looked forward to it for weeks, I must admit I was rather frustrated, especially as the cancellation came at such short notice. That said, I realise the situation was beyond your control.

I would prefer to keep my place for next month rather than receive a refund. Seeing the latest robots in person is a rare opportunity, and I would hate to miss it. However, it might be wise to book with two transport companies this time, just in case.

As for Friday, why not hold a mini robotics challenge in the club room? Teams could be given the same kit and an hour to build a robot that completes a simple task. It would keep everyone's enthusiasm alive until the trip.

Kind regards,

Ulugbek Nazarov$zp$, 141),
($zp$m05-the-cooking-club-party-is-cancelled$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Zarina,

The food party is cancelled! I'm so sad because I wanted to cook my mum's plov for everyone. And we can't get our money back. I think that's unfair, but the ingredients are already bought, so maybe they can use them for something else. What do you think?

Lola$zp$, 51),
($zp$m05-the-cooking-club-party-is-cancelled$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Zarina,

Did you see the email? No party, and no refunds either! I'm not thrilled about losing the money, but I suppose the food's already been bought. As long as they use it for something we can all enjoy, I won't complain too much. Any ideas?

Lola$zp$, 48),
($zp$m05-the-cooking-club-party-is-cancelled$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Saidova,

Thank you for your email. I am really disappointed that the party is cancelled, because it was the event I liked most this year. I also feel a little unhappy about the fee, but I understand that the ingredients were already bought.

I think the club could use the ingredients for a free cooking class in January. Members could cook together and then eat the food. If some products cannot wait, you could give them to a children's home or a family that needs help.

To celebrate the end of the year, we could meet in a cafe and each member could bring one small homemade dessert. This would be cheap and still very friendly.

I hope these ideas help.

Yours sincerely,

Lola Ergasheva$zp$, 127),
($zp$m05-the-cooking-club-party-is-cancelled$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Saidova,

Thank you for explaining the situation so clearly. I was genuinely disappointed to hear about the cancellation, as the party is always the highlight of our year. While losing the fee is frustrating, I accept that refunds are impossible once the money has been spent.

That said, the ingredients should not go to waste. Perhaps the club could hold a free cooking session in early January, so that members still get something in return for their fee. Anything that will not keep until then could be donated to a local food bank, which I am sure members would support.

As an alternative celebration, we could organise a simple potluck evening in a cafe, where everyone brings a dish they are proud of. It would cost very little and keep the spirit of the club alive.

Yours sincerely,

Lola Ergasheva$zp$, 142),
($zp$m06-the-travel-club-needs-a-speaker$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Shahzod,

Did you read Lisa's email? They need someone to give a talk next month. I'm thinking of talking about my trip to Samarkand last summer. I'm a bit nervous, but I think it will be good practice. Can you help me with the photos?

Thanks,

Akmal$zp$, 48),
($zp$m06-the-travel-club-needs-a-speaker$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Shahzod,

Guess what? I've decided to volunteer for next month's travel talk. I'm going to tell everyone about my week in the Fergana Valley, especially the silk workshops in Margilan. I'm a bit nervous about speaking in front of people, so would you mind listening to a practice run?

Akmal$zp$, 51),
($zp$m06-the-travel-club-needs-a-speaker$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Brown,

I read your email about the monthly talk, and I would like to volunteer to give it next month.

Last summer I travelled to Samarkand with my family for five days. It was my first time there, and I was amazed by the history of the city.

In my talk, I would like to show photos of the Registan and Shah-i-Zinda and explain a little about their history. I would also like to talk about the food, because we tried many local dishes, and the people, who were very friendly and helpful. At the end, I could give members some practical tips, for example the best time to visit and how to travel there cheaply by train.

The talk will take about twenty minutes. Please let me know the date and time.

Best regards,

Akmal Rakhimov$zp$, 139),
($zp$m06-the-travel-club-needs-a-speaker$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Brown,

I was sorry to hear that next month's speaker has moved away, but I would be delighted to step in and give the talk myself.

Last autumn I spent a week travelling around the Fergana Valley, and it turned out to be one of the most memorable trips I have ever taken. What struck me most was how different each town felt, despite being only an hour or two apart.

In my talk, I would focus on the traditional crafts of the region, particularly the silk workshops in Margilan and the pottery of Rishtan, where I was able to try making a bowl myself. I would also share some practical advice on getting around by shared taxi, which many members may find useful.

I would need about twenty minutes and a projector for my photos.

Kind regards,

Akmal Rakhimov$zp$, 142),
($zp$m07-yoga-classes-are-cancelled$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Nilufar,

Have you heard the news? Our yoga classes are finished! I'm really unhappy because yoga helps me relax after work. They say we can join other classes, so I'm going to try pilates on Tuesday. Why don't you come with me?

See you,

Shahnoza$zp$, 46),
($zp$m07-yoga-classes-are-cancelled$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Nilufar,

I can't believe our yoga classes have been dropped. They were the only thing keeping me sane after work! And no refund, of course. I've decided to give pilates a go until they find someone new. It's similar enough, I think. Fancy trying it with me on Tuesday?

Shahnoza$zp$, 51),
($zp$m07-yoga-classes-are-cancelled$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Kholmatov,

I am writing about your email about the yoga classes. I am very sorry that they are stopping, because I joined the centre mainly for yoga. I have been to the evening class twice a week for a year.

I am also not happy about the refund. I understand that you cannot return the money, but I think members should get a discount for next month, because we are not getting the service we paid for.

Until you find a new teacher, I would like the centre to offer a stretching or pilates class in the evening, at the same time as yoga. Many members work during the day, so evening classes are very important for us. Online yoga videos could also help.

I hope you find a new teacher soon.

Yours sincerely,

Shahnoza Mirzaeva$zp$, 138),
($zp$m07-yoga-classes-are-cancelled$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Kholmatov,

I was very disappointed to learn that the evening yoga classes are to be discontinued. Yoga was my main reason for joining the centre, and many of the regular members feel the same way.

While I appreciate being allowed to join other classes, I am not entirely satisfied with the refund policy. A two- or three-month gap is a significant change to the service we signed up for, so a partial discount on the membership fee would seem fair.

In the meantime, I would suggest introducing an evening pilates or stretching class, as these would appeal to the same group of people. Another option would be to invite a guest yoga teacher once a week, even on a temporary basis. This would keep members interested until a permanent teacher can be found.

Thank you for considering my suggestions.

Yours sincerely,

Shahnoza Mirzaeva$zp$, 145),
($zp$m08-the-online-shop-adds-delivery-charges$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Malika,

StyleBox will charge for delivery from April! If your order is under 300,000 so'm, you have to pay 25,000 so'm. I think it's too expensive, because I usually buy one or two small things. Maybe we can order together to get free delivery?

Bye,

Sevara$zp$, 47),
($zp$m08-the-online-shop-adds-delivery-charges$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Malika,

Bad news for our shopping habit: StyleBox is bringing in delivery charges for orders under 300,000. Paying 25,000 extra for a single T-shirt seems a bit much to me. Here's a thought, though. Why don't we combine our orders? That way we'd both avoid the fee.

Sevara$zp$, 49),
($zp$m08-the-online-shop-adds-delivery-charges$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear StyleBox Team,

I am writing about your email on the new delivery charge. I have been your customer for two years, and I am not happy about this change.

I understand that delivery costs have risen, but 25,000 so'm is a lot of money for a small order. I usually buy only one or two items, so I will have to pay this fee almost every time. I think many customers like me will start shopping in other places.

I have a few ideas. Maybe you could make the charge lower, for example 10,000 so'm. You could also give free delivery to regular customers, or let us collect orders from a pick-up point for free.

I hope you will think about these suggestions.

Yours faithfully,

Sevara Abdullaeva$zp$, 128),
($zp$m08-the-online-shop-adds-delivery-charges$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear StyleBox Team,

Thank you for informing me about the new delivery charges. As a loyal customer of more than two years, I have to say I was disappointed by this decision.

Although I understand that delivery costs have risen, a fee of 25,000 so'm seems excessive for smaller orders. Most of my purchases are under 300,000 so'm, which means I would effectively be paying more for every order. Customers like me may well decide to buy from competitors who still offer free delivery.

If the charge is unavoidable, perhaps you could consider a reduced fee for regular customers or a loyalty scheme that rewards frequent orders with free delivery. Alternatively, offering free collection from pick-up points in major cities would give customers a cheaper option without adding to your costs.

I hope you will take these ideas into account.

Yours faithfully,

Sevara Abdullaeva$zp$, 144),
($zp$m09-the-authors-visit-is-cancelled$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Barno,

Laura Mills isn't coming on Thursday! I'm so disappointed because I had many questions for her. She will sign her new book, but it costs 120,000 so'm. That's too expensive for me, so I won't buy it. Maybe we can share one copy?

Love,

Feruza$zp$, 47),
($zp$m09-the-authors-visit-is-cancelled$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Barno,

What a shame about Laura Mills! I was really looking forward to hearing her talk about her writing. I'm tempted by a signed copy, but 120,000 is quite steep for a student budget. I'll probably wait for the library to get it. Are you going to splash out?

Feruza$zp$, 51),
($zp$m09-the-authors-visit-is-cancelled$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Kasimova,

Thank you for your email. I am very sorry to hear that Laura Mills cannot come, and I hope her family problem is solved soon. I was really looking forward to meeting her.

I would like to buy a signed copy of her new novel. 120,000 so'm is quite expensive, but a signed book is special, and I love her writing.

On Thursday, we could still have a meeting about her books. Each member could choose a favourite chapter and read a short part of it aloud. Then we could discuss the questions we wanted to ask her and send them to her by email. Maybe she could answer them later in a short video.

I hope these ideas are useful.

Best regards,

Feruza Akhmedova$zp$, 128),
($zp$m09-the-authors-visit-is-cancelled$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Kasimova,

I was sorry to hear that Laura Mills will not be able to join us, and I hope her family situation improves soon. Meeting her was the event I had been looking forward to most this term.

I would certainly like to reserve a signed copy of her new novel. Although the price is a little high, a signed edition is something I would treasure.

As for Thursday, rather than cancel the meeting, we could turn it into an evening dedicated to her work. Members might each present a passage they found particularly moving and explain why. We could also put together a list of questions for her, which you could send on her behalf. If she agreed to answer them in a short recorded message, it would make up for the missed visit.

Kind regards,

Feruza Akhmedova$zp$, 141),
($zp$m10-feedback-on-a-smartwatch$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Javlon,

You asked about my new smartwatch. It looks great, but the battery only lasts one day, not five days like the advert said. Also, the step counter isn't correct. I'm going to ask for a refund. I think you should choose a different model.

Bye,

Doniyor$zp$, 48),
($zp$m10-feedback-on-a-smartwatch$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Javlon,

You were asking about the FitPro 5. Honestly, I'd steer clear. It looks stylish enough, but the battery barely lasts a day, despite the five days they promise. The heart-rate readings are all over the place, too. I'm sending mine back, so I'd look at other brands if I were you.

Doniyor$zp$, 54),
($zp$m10-feedback-on-a-smartwatch$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Sir or Madam,

I am writing about the FitPro 5 smartwatch which I bought from your website two weeks ago. I am not happy with it.

At first, the watch worked well, but after a few days I noticed some problems. The biggest problem is the battery. Your website says it lasts five days, but my watch needs charging every evening. Also, the step counter does not work correctly. Yesterday I walked for one hour, but it showed only 800 steps.

I have tried to restart the watch, but nothing has changed. Because of these problems, I would prefer a full refund, not a replacement. I do not want the same problem again.

Please tell me how I can send the watch back.

Yours faithfully,

Doniyor Khasanov$zp$, 128),
($zp$m10-feedback-on-a-smartwatch$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Sir or Madam,

Thank you for your email. I am afraid my experience with the FitPro 5 smartwatch, which I bought from TechZone on 3 March, has been disappointing.

The most serious issue is the battery life. Although the product description promises up to five days, the watch rarely lasts longer than a single day, even with the screen brightness turned down. In addition, the step counter and heart-rate monitor give clearly inaccurate readings. After a brisk one-hour walk, for example, it recorded fewer than a thousand steps.

I have already reset the watch twice and updated the software, but neither solved the problem. Given that these faults suggest a design issue rather than a single faulty unit, I would prefer a full refund rather than a replacement.

I would be grateful if you could explain how to return the item.

Yours faithfully,

Doniyor Khasanov$zp$, 146),
($zp$m11-feedback-on-a-hotel-stay$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Dildora,

You asked about the Silk Road Hotel. The staff were really kind and the breakfast was delicious. But my room was next to the lift, so it was very noisy at night. If you go, ask for a quiet room on a high floor.

Take care,

Nigora$zp$, 49),
($zp$m11-feedback-on-a-hotel-stay$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Dildora,

About the Silk Road Hotel: it's a bit of a mixed bag. The staff couldn't have been friendlier and the breakfast was superb. Unfortunately, my room was right by the lift, so I barely slept. I'd still recommend it, but insist on a quiet room when you book.

Nigora$zp$, 51),
($zp$m11-feedback-on-a-hotel-stay$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Petrova,

Thank you for your email. I stayed at your hotel from 12 to 14 April, and I would like to tell you about my experience.

There were many good things. The staff at reception were very friendly and helpful, and the breakfast was excellent, with lots of fresh fruit and local bread.

However, I was not happy with my room. It was next to the lift, so it was very noisy, and I could not sleep well. Also, the Wi-Fi in the room was very slow, so I could not finish my work in the evening.

To make the next stay better, I suggest giving guests a choice of a quiet room when they book. Faster internet in the rooms would also help a lot.

Best regards,

Nigora Tashpulatova$zp$, 132),
($zp$m11-feedback-on-a-hotel-stay$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Petrova,

Thank you for asking for my feedback. I stayed at the Silk Road Hotel from 12 to 14 April, and overall it was a pleasant experience, although there were a couple of issues worth mentioning.

Your staff deserve particular praise. The receptionists were welcoming and went out of their way to help me arrange a taxi at short notice, and the breakfast was among the best I have had in any hotel.

Unfortunately, my room was directly beside the lift, and the constant noise made it difficult to get a proper night's sleep. The Wi-Fi was also too unreliable for evening work.

I would suggest allowing guests to request a quieter room when booking, and perhaps upgrading the internet connection on the upper floors. With these changes, I would happily return.

Kind regards,

Nigora Tashpulatova$zp$, 138),
($zp$m12-the-college-talent-show$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Otabek,

You missed a great show on Friday! My favourite part was a boy from our group who played the doira. Everybody was dancing. The only problem was the sound, because sometimes we couldn't hear the singers. Next year you must come with me!

See you,

Farrukh$zp$, 48),
($zp$m12-the-college-talent-show$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Otabek,

You really missed out on Friday! The talent show was far better than I'd expected. A first-year student did a stand-up comedy act that had the whole hall in stitches. The sound system kept letting people down, though. Anyway, I'm seriously thinking of entering next year. Any ideas?

Farrukh$zp$, 51),
($zp$m12-the-college-talent-show$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Student Council,

Thank you for organising the talent show. I really enjoyed it, and I think many students did too.

There were many things I liked. The performers were very talented, especially the student who played the doira and the group who did a traditional dance. The hall was also beautifully decorated.

However, there were a few problems. The sound was not good, so sometimes we could not hear the singers at the back. Also, the show was too long. It finished at ten o'clock, and many students had to leave early.

Next year I would like to take part. I have played the guitar for three years, so I would like to play and sing a popular song with my friend.

Best wishes,

Farrukh Ismoilov$zp$, 127),
($zp$m12-the-college-talent-show$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Student Council,

Congratulations on a very successful talent show. It was clear that a great deal of effort had gone into organising it, and the atmosphere in the hall was fantastic.

What impressed me most was the variety of acts. The traditional dance group and the first-year student's stand-up comedy were particular highlights, and the decorations gave the evening a real sense of occasion.

That said, two things could be improved. The sound system was unreliable, which meant those of us at the back often missed the lyrics. The show also ran for nearly four hours, so perhaps limiting each act to five minutes would keep the audience engaged.

I would definitely like to perform next year. I have been playing the guitar for three years, and I am hoping to perform one of my own songs with a friend.

Kind regards,

Farrukh Ismoilov$zp$, 145),
($zp$m13-the-bike-rental-service-changes-its-prices$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Behruz,

Did you see the CityBike email? The price will be 5,000 so'm an hour from next month. That's almost double! I'm not happy, because I ride to university every day. But the electric bikes sound cool. Maybe we should try them together on Saturday?

Bye,

Mirjalol$zp$, 48),
($zp$m13-the-bike-rental-service-changes-its-prices$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Behruz,

Have you heard CityBike are almost doubling their prices? I use them every day to get to uni, so it's going to add up. I suppose the new electric bikes might make up for it, but I'm not convinced. I might start walking more. What will you do?

Mirjalol$zp$, 51),
($zp$m13-the-bike-rental-service-changes-its-prices$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear CityBike Team,

Thank you for your email about the new prices. I have used your bikes for more than a year, and I like your service very much. However, I am not happy about the price increase.

I ride a bike to university every day. The trip takes about forty minutes there and back, so with the new price I will pay much more every month. For students, this is a lot of money.

I think the new electric bikes are a good idea, but please do not make everyone pay more. Maybe you could offer a cheaper monthly pass for students or for people who use the bikes every day. It would also be useful to have more stations near universities and metro stations.

Best regards,

Mirjalol Khodjaev$zp$, 130),
($zp$m13-the-bike-rental-service-changes-its-prices$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear CityBike Team,

Thank you for letting me know about the upcoming price change. As someone who has relied on your bikes for over a year, I must say I have mixed feelings about it.

On the one hand, more electric bikes and parking stations are a welcome improvement. On the other hand, a rise from 3,000 to 5,000 so'm is steep, particularly for students like me who ride to university every day. Over a month, the difference becomes considerable.

Rather than raising the price for everyone, perhaps you could introduce a monthly subscription for regular users, with a discount for students. This would reward loyal customers while still funding the new bikes. I would also recommend placing more stations near metro exits, since many people combine cycling with public transport.

I hope you will consider these ideas.

Yours faithfully,

Mirjalol Khodjaev$zp$, 142),
($zp$m14-the-english-course-timetable-changes$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Mohira,

Did you get the email about Saturday classes? I'm really worried, because I work on Saturday mornings. I don't want to stop the course, so I'm going to write to the director and ask about online lessons. What about you? Can you come on Saturdays?

Bye,

Sitora$zp$, 49),
($zp$m14-the-english-course-timetable-changes$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Mohira,

Saturday mornings! I could hardly believe it when I read the email. I've got a shift at the shop then, so it's a real problem for me. I'd hate to drop out now, so I'm going to ask whether they can offer online lessons instead. How about you?

Sitora$zp$, 51),
($zp$m14-the-english-course-timetable-changes$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Dr Karimova,

Thank you for your email about the new timetable. Unfortunately, this change will be very difficult for me.

I work in a shop every Saturday from 8 a.m. to 2 p.m., so I cannot come to class on Saturday mornings. I really enjoy the course, and my English has improved a lot, so I do not want to stop.

I would like to suggest some other options. Maybe the evening classes could take place online, for example on Zoom, at the same time as before. Another idea is to find a room in a different building for Monday and Wednesday evenings. If these are not possible, could I join another group on Sunday?

I hope we can find a solution, because I want to continue the course.

Yours sincerely,

Sitora Nematova$zp$, 134),
($zp$m14-the-english-course-timetable-changes$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Dr Karimova,

Thank you for explaining the reasons behind the timetable change. While I understand the situation, I am afraid the new schedule would make it impossible for me to attend.

I work every Saturday morning, and my employer is unable to change my shifts. This is particularly disappointing, as I have made real progress this term and was hoping to take the B2 exam in the summer.

I would very much like to continue, so I would like to propose a few alternatives. The Monday and Wednesday classes could perhaps be moved online at the same time, which would cost the school nothing extra. Alternatively, it might be possible to rent a classroom in a nearby school or library for those two evenings.

I would be grateful if you could let me know whether either option is possible.

Yours sincerely,

Sitora Nematova$zp$, 144),
($zp$m15-a-new-restaurant-invites-you-to-try-its-menu$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Asal,

Guess what? The new restaurant near my house, Bahor, has invited me to a free dinner on Friday at seven. They want us to try the new menu and give our opinion. Would you like to come with me? It will be fun!

Hugs,

Gulchehra$zp$, 47),
($zp$m15-a-new-restaurant-invites-you-to-try-its-menu$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Asal,

Are you free on Friday evening? That new restaurant on my street, Bahor, is holding a free tasting dinner, and I've been invited. All we have to do is give them some honest feedback afterwards. Free food and an excuse to catch up, so how could you say no?

Gulchehra$zp$, 52),
($zp$m15-a-new-restaurant-invites-you-to-try-its-menu$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Yuldashev,

Thank you very much for your kind invitation. I would be happy to come to the dinner on Friday at 7 p.m. Can I bring my friend with me?

I have one special request. My friend is vegetarian, so it would be great if there were some dishes without meat. I would also like to try some traditional Uzbek salads.

I hope your restaurant will be a place for families. In our area there are many young families, but there are not many restaurants with a children's menu or a small play area. I also hope the prices will be reasonable, so people can come often, not only for special days.

After the dinner, I will be glad to give you my honest opinion.

Best regards,

Gulchehra Rasulova$zp$, 131),
($zp$m15-a-new-restaurant-invites-you-to-try-its-menu$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Yuldashev,

Thank you for your generous invitation. I would be delighted to attend the dinner on Friday, and I was wondering whether I might bring a friend along.

If possible, I would appreciate it if a few vegetarian dishes could be included, as my friend does not eat meat. I would also be keen to try any regional specialities, since these are often what make a new restaurant stand out.

As a local resident, I sincerely hope Bahor will become a place that families can visit regularly rather than only on special occasions. There are very few restaurants nearby with a children's menu, so that could give you a real advantage. Reasonable lunchtime prices would also attract people working in the area.

I look forward to giving you my honest impressions.

Kind regards,

Gulchehra Rasulova$zp$, 137),
($zp$m16-the-library-changes-its-opening-hours$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Laylo,

Bad news! From next month the library will close at six and it won't open on Sundays. I'm really upset, because I always study there after my classes. Where are we going to prepare for our exams? Maybe we can find a quiet cafe?

Bye,

Munisa$zp$, 48),
($zp$m16-the-library-changes-its-opening-hours$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Laylo,

Have you heard? The library's going to shut at six on weekdays and won't open at all on Sundays. That's a disaster for us, with exams coming up. I'm going to write to the manager about it, but we might need a backup plan. Any ideas?

Munisa$zp$, 49),
($zp$m16-the-library-changes-its-opening-hours$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Tojieva,

I am writing about the new opening hours of the library. I am sorry to hear about the staff problem, but this change will be very difficult for me.

I am a university student, and my classes finish at 5 p.m. Every day I come to the library after class and study until about 8 p.m., because it is quiet and I can use the computers. On Sundays I usually spend the whole day there. With the new hours, I will have almost no time to study.

I have some ideas. Maybe students could work as volunteers in the evenings to help the staff. You could also keep only one reading room open until 9 p.m. Another idea is to open on Sunday and close on Monday instead.

Yours sincerely,

Munisa Valieva$zp$, 135),
($zp$m16-the-library-changes-its-opening-hours$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Tojieva,

Thank you for informing readers about the new opening hours. While I understand the difficulties caused by staff shortages, I am concerned that the change will affect many students like myself.

My classes finish at five, so the evening hours are the only time I can use the library. It is one of the few places where I can study in peace and use a computer, and I rely on it even more as my final exams approach. Losing Sundays as well would leave me with almost no study time.

Perhaps the library could recruit student volunteers to help supervise one reading room until 9 p.m. Alternatively, closing on Mondays instead of Sundays would make the library available when most working people and students are free. Either solution would make a real difference.

Yours sincerely,

Munisa Valieva$zp$, 140),
($zp$m17-a-community-clean-up-day$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Ravshan,

There's a clean-up day in our park on Saturday 15 April. They need people to collect rubbish, plant flowers and paint benches. I'm going to paint benches because it sounds fun. Do you want to come with me? We can have lunch together after.

See you,

Abror$zp$, 49),
($zp$m17-a-community-clean-up-day$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Ravshan,

The neighbourhood committee is organising a clean-up day in the park on the 15th, and I've signed up to help paint the benches. It's a good chance to do something useful and meet the neighbours. Why don't you come along too? I'll even buy you lunch afterwards!

Abror$zp$, 50),
($zp$m17-a-community-clean-up-day$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Mamatov,

Thank you for organising the clean-up day. I think it is a great idea, because the park and the river are often dirty, and many families go there at the weekend.

I would be happy to help on 15 April. I would like to paint the benches, because I am good at painting and I have done it before at my grandmother's house. I can also bring two brushes.

For children, I have some ideas. We could make a competition to see which team collects the most rubbish, and the winners could get a small prize. Children could also plant their own flowers and put their names next to them. At the end, a small picnic for all the families would be nice.

Best wishes,

Abror Sultonov$zp$, 130),
($zp$m17-a-community-clean-up-day$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Mamatov,

I was delighted to hear about the clean-up day. The park and the riverbank have become increasingly neglected, so this is exactly the kind of initiative our neighbourhood needs.

I would be glad to volunteer on 15 April. I would prefer to help paint the benches, as I have some experience with outdoor painting and can bring my own brushes and gloves.

To get children involved, you could turn the rubbish collection into a friendly team competition, with small prizes for the winners. Another idea would be to let each child plant a flower and mark it with a name card, which would encourage them to look after the park in future. Finally, ending the day with a shared picnic would give neighbours a chance to get to know each other.

Kind regards,

Abror Sultonov$zp$, 138),
($zp$m18-volunteers-for-a-charity-marathon$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sherzod,

Do you remember the charity marathon? It's on 10 May, and they need volunteers. The money goes to the children's hospital. I want to give water to the runners. Will you help with me? It's only one day, and it's for a good cause.

Bye,

Dostonbek$zp$, 48),
($zp$m18-volunteers-for-a-charity-marathon$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sherzod,

The charity marathon is on 10 May this year, and they're short of volunteers. All the money goes to the children's hospital, so it's a really worthwhile cause. I'm signing up for the water station. Would you join me? It'd be much more fun with a friend.

Dostonbek$zp$, 50),
($zp$m18-volunteers-for-a-charity-marathon$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Khamidova,

Thank you for your email. I would be very happy to help at the charity marathon on 10 May, because I think helping the children's hospital is very important.

I would like to take photos. Photography is my hobby, and I have a good camera. I think nice photos of the runners and the volunteers could be useful for your website and social media, and they could help you find more runners next year.

I also have two ideas to raise more money. First, you could sell T-shirts with the marathon logo. Second, local cafes could have a stand near the finish line and give part of their money to the charity.

I look forward to hearing from you.

Yours sincerely,

Dostonbek Normatov$zp$, 126),
($zp$m18-volunteers-for-a-charity-marathon$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Khamidova,

I would be delighted to volunteer at this year's marathon. Supporting the children's hospital is a cause close to my heart, and I am glad to be able to contribute.

I would prefer to work as a photographer. Photography has been my hobby for several years, and I have my own professional camera. Good photos would not only capture the atmosphere of the day but could also be used to promote next year's event and attract new sponsors.

As for raising more money, you might consider selling the photos to the runners online, with all the profits going to the hospital. Many participants would happily pay for a picture of themselves crossing the finish line. Another option would be inviting local businesses to sponsor each kilometre of the route.

Kind regards,

Dostonbek Normatov$zp$, 136),
($zp$m19-you-won-a-photography-competition$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Kamila,

I have great news! My photo of the old city won second prize in the "My City" competition! I'm so happy. The ceremony is on 3 June at the City Art Gallery, and I have to give a speech. Can you come and support me?

Love,

Nozima$zp$, 49),
($zp$m19-you-won-a-photography-competition$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Kamila,

You won't believe it, but my photo of the old town came second in the "My City" competition! I'm still in shock. There's an awards ceremony at the City Art Gallery on 3 June, and I've been asked to give a speech. I'd love you to be there for moral support.

Nozima$zp$, 54),
($zp$m19-you-won-a-photography-competition$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Rahmonova,

Thank you very much for your email. I was so surprised and happy when I read it. This is the first time I have won a prize for my photos.

I will definitely come to the ceremony on 3 June, and I would be glad to give a short speech.

In my speech, I would like to explain the story of my photo. I took it early in the morning in the old part of our city. In the photo, an old man is selling bread, and the sun is shining on the old buildings behind him. I wanted to show that our city is modern, but it still keeps its traditions. I would also like to thank my family, who bought me my first camera.

Best regards,

Nozima Saidova$zp$, 133),
($zp$m19-you-won-a-photography-competition$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Rahmonova,

Thank you so much for your wonderful news. I was absolutely thrilled to hear that my photo had been chosen, especially given the high standard of the other entries.

I would be honoured to attend the ceremony on 3 June and to say a few words.

In my speech, I would like to talk about the moment behind the photo. I took it at dawn in the old town, where an elderly baker was laying out fresh bread as the first light reached the walls behind him. What drew me to the scene was the contrast between our fast-changing city and the traditions that quietly continue within it. I would also like to thank my grandfather, who first taught me to notice such details.

I look forward to meeting you at the gallery.

Kind regards,

Nozima Saidova$zp$, 140),
($zp$m20-the-language-centre-moves-classes-online$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Firdavs,

Did you read the email? All our classes will be on Zoom in January. I'm not very happy, because my internet at home is slow and I learn better in class. But at least we don't need to go out in the cold! How do you feel about it?

Bye,

Sanjar$zp$, 53),
($zp$m20-the-language-centre-moves-classes-online$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Firdavs,

So we're going online for the whole of January. I've got mixed feelings, to be honest. Not having to travel in the cold is a bonus, but my internet connection is hopeless, and I find it hard to concentrate at home. Shall we join the lessons from the library together?

Sanjar$zp$, 53),
($zp$m20-the-language-centre-moves-classes-online$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Ganieva,

Thank you for your email about the online classes. I understand that the repairs are necessary, but I am a little worried about studying online for a whole month.

My main problem is the internet. At home my connection is quite slow, and sometimes the video stops. Also, my younger brothers are often noisy, so it is difficult to concentrate and speak in class.

To make online lessons more useful, teachers could put us in small groups more often, because then everyone has a chance to speak. It would also help if teachers recorded the lessons, so students with internet problems could watch them later. Finally, short online quizzes at the end of each lesson would make the classes more interesting.

Best regards,

Sanjar Ibragimov$zp$, 128),
($zp$m20-the-language-centre-moves-classes-online$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Ganieva,

Thank you for keeping us informed about the repairs. Although I understand the decision, I must admit I have some reservations about spending a whole month learning online.

My main concern is my internet connection, which is often too unstable for video calls. I also share a small flat with my family, so finding a quiet place to speak during lessons is not always easy.

There are several ways teachers could make the lessons more effective. Using breakout rooms for pair and group work would ensure that everyone gets enough speaking practice, rather than a few confident students dominating. Recording each session would allow those with connection problems to catch up later. Finally, interactive activities such as quick polls and quizzes would help keep students focused.

Thank you for considering these suggestions.

Yours sincerely,

Sanjar Ibragimov$zp$, 139),
($zp$m21-the-youth-science-fair$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Islom,

There's a science fair on 22 March! I want to present my project about cleaning water with sand and charcoal. Do you want to do it with me? You are good at chemistry, so you can help me with the experiments. Let me know soon!

Cheers,

Bobur$zp$, 49),
($zp$m21-the-youth-science-fair$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Islom,

Have you seen that the city science fair is on 22 March? I'm thinking of entering my water filter project, and I'd love you to be my partner. You know far more chemistry than I do, and two heads are better than one. What do you reckon?

Bobur$zp$, 50),
($zp$m21-the-youth-science-fair$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Ergashev,

Thank you for your email about the science fair. I would like to take part by presenting a project with my friend Islom.

Our project is about cleaning dirty water at home. We made a simple filter from a plastic bottle, sand, small stones and charcoal. In our experiment, the filter made muddy water much cleaner. We want to show that families in villages can make this filter cheaply.

For our presentation, we will need one table near a power socket, because we want to use a laptop to show photos and results. We will also need two large glass containers and some water.

Please let me know if this is possible. We are very excited about the fair.

Best regards,

Bobur Alimov$zp$, 126),
($zp$m21-the-youth-science-fair$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Ergashev,

Thank you for letting us know about the science fair. My friend Islom and I would be very keen to present a project this year.

We have designed a low-cost water filter made from a plastic bottle, layers of sand and gravel, and activated charcoal. In our tests, it removed most of the visible dirt from river water and noticeably improved its smell. Our aim is to show that families in rural areas could build such a filter for less than 20,000 so'm.

For the presentation, we would need a table close to a power socket so that we can run a laptop with our results. Ideally, we would also have access to a sink, as we plan to demonstrate the filter live for visitors.

I look forward to hearing whether this would be possible.

Kind regards,

Bobur Alimov$zp$, 142),
($zp$m22-a-drone-workshop$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Shohruh,

Did you see the email about the drone workshop? I really want to go! I got a small drone for my birthday, but I don't know how to fly it well. There are only 15 places, so we should write to the organiser quickly. Are you interested?

Bye,

Jamshid$zp$, 51),
($zp$m22-a-drone-workshop$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Shohruh,

Have you seen they're running a drone workshop next month? I'm desperate to get a place. I've been messing around with my little drone for months, but I still crash it every other flight. There are only 15 spots, so we'd better apply today. Are you in?

Jamshid$zp$, 50),
($zp$m22-a-drone-workshop$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Abdurakhmonov,

I am writing because I am very interested in the drone workshop next month.

I have been interested in drones for two years. Last year my parents gave me a small drone for my birthday, and I fly it in the park at the weekend. I can take off and land, but I still find it difficult to fly in the wind, and I often crash it.

At the workshop, I would like to learn how to control a drone better and how to take good photos and videos from the air. I would also like to know how drones are used in real jobs, for example in farming or building. In the future, I want to study engineering, so this workshop would be very useful for me.

Thank you for considering me.

Yours sincerely,

Jamshid Tokhtaev$zp$, 140),
($zp$m22-a-drone-workshop$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Abdurakhmonov,

I would like to apply for one of the places on next month's drone workshop.

Drones have fascinated me for some time, and I have been flying a small hobby drone for about a year. While I can handle basic take-offs and landings, I still struggle in windy conditions, and I have very little understanding of how the technology actually works.

What I would most like to learn is how drones are built and programmed, rather than simply how to fly them. I am also curious about their practical uses, such as monitoring crops or inspecting buildings, since I am planning to study engineering at university. Learning from someone who works with drones professionally would be an invaluable opportunity.

I hope you will consider my application.

Yours sincerely,

Jamshid Tokhtaev$zp$, 133),
($zp$m23-the-art-supply-shop-is-closing-a-branch$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Charos,

Colour World on Navoi Street is closing at the end of the month! I'm really sad because it's next to my art school. The other shop in Chilonzor is very far for me. I still have lots of points on my card, so let's go shopping this weekend!

Love,

Malika$zp$, 52),
($zp$m23-the-art-supply-shop-is-closing-a-branch$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Charos,

I've just heard that Colour World on Navoi Street is closing down. It's such a pity, as it's the only decent art shop near our school. I've still got loads of loyalty points, so I'm planning to stock up on paints this weekend. Want to come along?

Malika$zp$, 50),
($zp$m23-the-art-supply-shop-is-closing-a-branch$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Colour World,

Thank you for your email. I was very sorry to hear that the Navoi Street shop will close. I have bought paints and paper there almost every week for three years.

This change will be difficult for me. The shop is next to my art school, so I could buy materials quickly before class. The Chilonzor shop is more than one hour from my home by bus.

I think online orders are a good idea, but delivery must be fast and cheap. Maybe you could give free delivery to art students. Also, it would be helpful if students could order online and collect their things from a point near the art school.

Finally, I would like to use my loyalty points for online orders too.

Best regards,

Malika Nurmatova$zp$, 132),
($zp$m23-the-art-supply-shop-is-closing-a-branch$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Colour World team,

I was disappointed to learn that your Navoi Street branch is closing. As a regular customer for the past three years, I have always appreciated both its convenient location and the helpful advice of its staff.

The closure will affect me considerably. The branch is a short walk from my art school, whereas the Chilonzor shop takes over an hour to reach by public transport. Running out of a particular paint before a class will now be a real problem.

That said, the move to online orders is a sensible step. To support students in particular, you might offer free next-day delivery on orders over a certain amount, or set up a collection point near the art school. It would also be reassuring to know that loyalty points can be used online.

Kind regards,

Malika Nurmatova$zp$, 140),
($zp$m24-the-gym-raises-its-prices$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Ilhom,

Did you see that the gym is more expensive now? It's 320,000 a month from September! But it will be open all day and night, and we get a free session with a trainer. I think that's quite good for me, because I often finish work late.

Bye,

Sardor$zp$, 51),
($zp$m24-the-gym-raises-its-prices$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Ilhom,

The gym's putting its prices up to 320,000 from September. That's a big jump, but to be fair, they're opening round the clock and throwing in a free session with a trainer every month. Since I usually train late, it might actually suit me. What's your take?

Sardor$zp$, 50),
($zp$m24-the-gym-raises-its-prices$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Rakhmatov,

Thank you for your email about the new prices. I have been a member of your gym for two years, and I would like to give my opinion.

I think the 24-hour opening is a great idea. I often finish work at eight o'clock, so now I can exercise without hurrying. The free session with a trainer is also useful. However, the new price is quite high for many people, especially students.

To make the membership worth the price, you could add some group classes, for example yoga or boxing, at no extra cost. A small cafe with healthy drinks would also be nice. Finally, I think students should get a discount, or you could offer a cheaper membership for people who only come in the daytime.

Yours sincerely,

Sardor Kurbanov$zp$, 134),
($zp$m24-the-gym-raises-its-prices$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Rakhmatov,

Thank you for informing members about the upcoming changes. I have mixed feelings about them, and I would like to explain why.

The move to 24-hour opening is excellent news for people like me who work long hours, and the monthly session with a personal trainer is a genuinely useful addition. However, an increase of almost 30 per cent is considerable, and I suspect some members may leave as a result.

To justify the new price, you might consider including group classes such as yoga or circuit training in the membership. Better facilities in the changing rooms, including lockers that can be used overnight, would also make a difference. Finally, a cheaper off-peak option for students would help you keep younger members who cannot afford the full fee.

Yours sincerely,

Sardor Kurbanov$zp$, 135),
($zp$m25-the-university-canteen-changes-its-menu$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Nodir,

The canteen wants to sell more healthy food next term, like salads and soups. I think it's a good idea, because the fried food is not good for us. But the prices will go up by 10 per cent, and that's bad for students. What do you think?

Bye,

Elyor$zp$, 52),
($zp$m25-the-university-canteen-changes-its-menu$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Nodir,

Have you heard the canteen's planning a healthy makeover? More salads and soups, fewer chips. I'm all for it in principle, but a 10 per cent price rise is hard to swallow on a student budget. I'm going to suggest they keep a few cheap options. Thoughts?

Elyor$zp$, 50),
($zp$m25-the-university-canteen-changes-its-menu$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Student Union,

Thank you for asking for our opinion about the canteen. I agree with some of the changes, but not all of them.

I think it is a great idea to have more healthy food. Many students eat fried food every day because there is nothing else, and this is not good for our health. However, I do not agree with the higher prices. Many students do not have much money, and some may start buying cheap fast food outside the university.

On the new menu, I would like to see different soups every day, fresh salads and simple dishes like rice with vegetables. It would also be good to have one cheap "student meal" every day, so everyone can afford a healthy lunch.

Best regards,

Elyor Rakhmonov$zp$, 130),
($zp$m25-the-university-canteen-changes-its-menu$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Student Union,

Thank you for giving students the chance to comment on the proposed changes to the canteen.

I fully support the move towards healthier food. At the moment, the choice is dominated by fried dishes, and many of us end up eating them simply because there is no alternative. However, I am concerned about the 10 per cent price increase. For students on tight budgets, even small rises add up over a term, and some may turn to cheaper fast food outside the campus instead.

I would suggest a menu built around affordable dishes such as lentil soup, grilled chicken with rice and seasonal salads. In addition, a fixed-price daily meal at the current price would ensure that healthy eating does not become a privilege for those who can afford it.

Kind regards,

Elyor Rakhmonov$zp$, 137),
($zp$m26-your-bus-route-is-changing$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Aziza,

Bad news! From October, bus 45 won't stop at Bodomzor Street. The trip will be faster, but the new stop is twenty minutes from my house. I don't know how I'll get to college on time. Maybe we can walk to the new stop together in the mornings?

Bye,

Gulnoza$zp$, 52),
($zp$m26-your-bus-route-is-changing$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Aziza,

Did you know that bus 45 is going to skip Bodomzor Street from October? The journey will be quicker, apparently, but that's little comfort when the nearest stop is a twenty-minute walk away. I'm going to complain, but in the meantime, shall we walk there together each morning?

Gulnoza$zp$, 51),
($zp$m26-your-bus-route-is-changing$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Sir or Madam,

I am writing about the change to bus number 45. I have taken this bus from Bodomzor Street every morning for three years, and I am very worried about the new route.

The new stop on the main road is about twenty minutes from my house on foot. In winter it is cold and dark in the morning, so this walk will be difficult and not very safe. There are also many elderly people in my area who cannot walk so far.

I understand that a faster bus is useful for many passengers. However, I suggest keeping a few buses on the old route, especially in the morning and evening. Another idea is to start a small bus which goes from Bodomzor Street to the main road.

Yours faithfully,

Gulnoza Khalilova$zp$, 135),
($zp$m26-your-bus-route-is-changing$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Sir or Madam,

I am writing in response to your announcement about the new route for bus number 45. Although a shorter journey to the city centre will no doubt benefit many passengers, the change will cause serious difficulties for residents of Bodomzor Street.

I currently catch the bus right outside my building. Under the new route, the nearest stop will be a twenty-minute walk away, which is far from ideal on dark winter mornings. More importantly, many of my neighbours are elderly and simply cannot walk that distance.

I would therefore urge you to consider a compromise. Perhaps a limited number of buses could continue to use the old route during peak hours. Alternatively, a small shuttle bus linking Bodomzor Street with the main road would solve the problem at relatively little cost.

Yours faithfully,

Gulnoza Khalilova$zp$, 139),
($zp$m27-the-football-tournament-is-postponed$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Javohir,

The tournament is moved to August because of repairs to the pitch! I'm disappointed, because we trained so hard for June. But we have more time to get better now. Let's keep training on Saturdays. Can you tell the other players?

See you on the pitch,

Ibrohim$zp$, 49),
($zp$m27-the-football-tournament-is-postponed$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Javohir,

Bad news, mate. The tournament's been pushed back to August because the pitch is being repaired. I'm gutted, since we were in such good form. Still, it gives us extra time to sort out our defence. We should keep training on Saturdays. Can you spread the word?

Ibrohim$zp$, 50),
($zp$m27-the-football-tournament-is-postponed$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Usmonov,

Thank you for your email. To be honest, our team was disappointed to hear about the change, because we have been training hard for the tournament in June.

I talked to my teammates, and most of us can play in August. However, two players will be on holiday then, so we may need to find new players.

I have some ideas to keep players active until the tournament. First, you could organise friendly matches between teams on other pitches in the city. Second, a small five-a-side competition in July would be fun and good practice. Finally, you could share training videos online, so players can do exercises at home.

Thank you for organising the tournament. We are looking forward to it.

Best regards,

Ibrohim Hasanov$zp$, 128),
($zp$m27-the-football-tournament-is-postponed$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Usmonov,

Thank you for letting us know about the postponement. While the news was disappointing, especially as our team had been preparing intensively for June, we understand that players' safety must come first.

I am pleased to confirm that our team will be able to take part in August, although a couple of players will be away on holiday, so we may need to register substitutes.

To maintain momentum over the summer, you might consider arranging friendly matches between the registered teams on other pitches in the city. A one-day five-a-side event in July could also keep everyone motivated and give teams a chance to try out new players. Finally, sharing short fitness plans online would help players stay in shape individually.

We look forward to the tournament.

Kind regards,

Ibrohim Hasanov$zp$, 134),
($zp$m28-the-music-festival-is-cancelled$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Dilshod,

The festival is cancelled because of the storm! I'm so sad, because I waited for it all summer. I'm going to keep my ticket for next year and get the free T-shirt. Maybe we can go to a concert in the city this weekend instead?

Bye,

Rustam$zp$, 49),
($zp$m28-the-music-festival-is-cancelled$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Dilshod,

I can't believe they've called off the festival! I know safety comes first, but I'd been counting down the days. I'm going to hang on to my ticket for next year and grab the free T-shirt. Shall we find something else to do this weekend to cheer ourselves up?

Rustam$zp$, 52),
($zp$m28-the-music-festival-is-cancelled$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Summer Sounds Team,

Thank you for your email. I was very disappointed when I heard that the festival was cancelled, because I had been waiting for it since spring. However, I understand that the storm was dangerous.

I would like to keep my ticket for next year's festival and get the free T-shirt. I really like this festival, and I am sure that next year it will be even better.

For next year, I have a few ideas. Please invite more local bands, because many people want to hear Uzbek music too. It would also be great to have more food stalls and places to sit in the shade. Finally, you could have a plan for bad weather, for example a big tent, so the festival does not need to be cancelled.

Best regards,

Rustam Qodirov$zp$, 137),
($zp$m28-the-music-festival-is-cancelled$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Summer Sounds Team,

I was very disappointed to hear about the cancellation, as the festival was the highlight of my summer plans. That said, I fully support your decision, since no concert is worth putting people's safety at risk.

I would like to keep my ticket for next year rather than ask for a refund. The festival has always been well organised, and I am confident it will be worth the wait.

As for next year, I would encourage you to give more stage time to local bands, as they often attract a loyal and enthusiastic crowd. More shaded seating areas would also be welcome, particularly for families. Above all, it might be worth having a backup plan for bad weather, such as a large covered stage, so that a storm warning does not mean losing the whole event.

Kind regards,

Rustam Qodirov$zp$, 144),
($zp$m29-the-museum-offers-free-entry-for-students$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Lobar,

Good news! From next month, students can go to the city history museum for free on Friday afternoons. I haven't been there for years. Would you like to go with me on the first Friday? After the museum, we can have lunch in the park.

Love,

Saodat$zp$, 49),
($zp$m29-the-museum-offers-free-entry-for-students$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Lobar,

The history museum is letting students in for free on Friday afternoons from next month. I'm embarrassed to admit I haven't been since a school trip years ago! Why don't we go on the first Friday and grab something to eat afterwards? It'd make a nice change.

Saodat$zp$, 50),
($zp$m29-the-museum-offers-free-entry-for-students$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Rakhimova,

Thank you for your email. I think free entry for students is a wonderful idea. Many students are interested in history, but they do not have much money, so this will help them visit the museum more often.

I would like to suggest some events for Fridays. First, you could organise short tours with young guides who explain history in an interesting way. Second, students would enjoy quizzes or treasure hunts in the museum, with small prizes for the winners. Third, it would be great to have workshops where we can try traditional crafts, like pottery or embroidery.

Finally, please tell students about the events on Instagram and Telegram, because that is where most young people get their news.

Best regards,

Saodat Mirzaeva$zp$, 126),
($zp$m29-the-museum-offers-free-entry-for-students$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Rakhimova,

I was delighted to hear about the museum's plan to offer free entry to students on Friday afternoons. Cost is often what stops young people from visiting, so this is a welcome step.

However, free entry alone may not be enough to change habits. Many students see museums as quiet, formal places, so the Friday events will play a big part in changing that image.

I would suggest interactive activities such as themed treasure hunts, where small teams solve clues hidden around the exhibits. Hands-on workshops in traditional crafts like pottery would also appeal to students who learn by doing. Another idea would be evening talks by young historians, followed by an informal discussion.

Finally, promoting these events through Telegram channels and student unions would ensure they reach the right audience.

Kind regards,

Saodat Mirzaeva$zp$, 138),
($zp$m30-your-internet-provider-changes-its-plans$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Zafar,

Did you get the email from FastNet? The internet will be faster, but it will cost 150,000 so'm a month. I think I'll keep the new plan, because I play online games and watch films a lot. But the internet often stops in the evening, so I'm not happy.

Bye,

Akbar$zp$, 53),
($zp$m30-your-internet-provider-changes-its-plans$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Zafar,

FastNet is doubling our speed but charging 30,000 more a month. Personally, I'll stick with the new plan, since I work from home and need a reliable connection. Mind you, faster internet is pointless if it keeps cutting out every evening like it does now. What are you going to do?

Akbar$zp$, 54),
($zp$m30-your-internet-provider-changes-its-plans$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Sir or Madam,

Thank you for your email about the new internet plans. I would like to keep the faster plan at 150,000 so'm a month. I work from home three days a week and often have video meetings, so I need fast internet. My children also use it for online lessons.

However, I am not completely happy with your service. Almost every evening between 8 and 10 p.m., the internet becomes very slow or stops for a few minutes. Last month I called your support team twice, but the problem was not solved.

If I am going to pay more, I hope the connection will be stable. Could you please send a technician to check my line?

I look forward to your reply.

Yours faithfully,

Akbar Yuldashev$zp$, 129),
($zp$m30-your-internet-provider-changes-its-plans$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Sir or Madam,

Thank you for informing me about the changes to my internet plan.

I would like to move to the new 100 Mbps plan. As I work from home several days a week and regularly take part in video calls, a faster connection would make a noticeable difference to my work.

That said, I must point out that I am not entirely satisfied with your current service. For the past two months, my connection has dropped almost every evening between 8 and 10 p.m., and two calls to your support line have failed to resolve the issue. Paying more for a faster connection only makes sense if it is also reliable.

I would therefore be grateful if you could arrange for a technician to inspect my line before the new plan begins.

Yours faithfully,

Akbar Yuldashev$zp$, 139),
($zp$m31-your-buildings-courtyard-will-be-renovated$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Davron,

Did you read the email about the courtyard? I'm really happy, because now it's just old concrete. I hope they build a playground, because there's nowhere for the kids to play. But the car park will be closed for six weeks. Where will we park our cars?

Bye,

Kamol$zp$, 51),
($zp$m31-your-buildings-courtyard-will-be-renovated$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Davron,

At last, they're doing something about our courtyard! It's been a dusty car park for as long as I can remember. I'm hoping for a playground and some trees. The only downside is the car park closing for six weeks, which will be a headache. What would you like to see?

Kamol$zp$, 54),
($zp$m31-your-buildings-courtyard-will-be-renovated$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Toshev,

Thank you for your email about the courtyard. I think the plan is very good, because our courtyard is old and there is nothing for families there.

However, I am a little worried about the car park. Six weeks is a long time, and many residents, including me, drive to work every day. Could you find a temporary place for our cars near the building?

In the new courtyard, I would most like to see a children's playground. There are more than twenty children in our building, and now they play on the road, which is dangerous. I would also like some trees and benches, so older people can sit outside in the evening.

Thank you for asking for our opinion.

Best regards,

Kamol Askarov$zp$, 128),
($zp$m31-your-buildings-courtyard-will-be-renovated$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Toshev,

I was pleased to hear about the plans for our courtyard, which has been in poor condition for many years. A renovation is long overdue.

My only concern is the six-week closure of the car park. Many residents depend on their cars to get to work, and the surrounding streets are already crowded. It would help a great deal if the management could arrange temporary parking nearby, perhaps at the school across the road during the summer holidays.

As for the new courtyard, I would strongly recommend a safe children's playground. At present, children in our building have nowhere to play except the road, which is clearly dangerous. Planting trees would provide much-needed shade in summer, and a few benches would give elderly residents a pleasant place to meet.

Kind regards,

Kamol Askarov$zp$, 136),
($zp$m32-the-summer-camp-changes-its-dates$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sabina,

The camp is in August now, not July! I'm a bit sad, because I wanted to go in July. But I can still go, because my family's holiday is at the end of August. Can you come in August too? It won't be fun without you!

Love,

Ozoda$zp$, 50),
($zp$m32-the-summer-camp-changes-its-dates$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sabina,

They've moved the camp to the first two weeks of August. It threw me at first, but luckily our family trip isn't until later in the month, so I can still make it. Please tell me you can too. It just wouldn't be the same without you!

Ozoda$zp$, 50),
($zp$m32-the-summer-camp-changes-its-dates$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Mansurova,

Thank you for your email about the new dates. At first I was a little disappointed, because I had planned my whole summer around the camp in July. However, I understand that the buildings must be safe.

I am happy to say that I can still come from 1 to 14 August. My family is going on holiday at the end of August, so there is no problem.

I am really looking forward to the speaking clubs with native speakers, because I want to improve my speaking for my exam. I am also excited about the hiking trip and the evening campfire, where we can sing songs and play games. It will be a great chance to make new friends.

See you in August.

Best regards,

Ozoda Nurullaeva$zp$, 131),
($zp$m32-the-summer-camp-changes-its-dates$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Mansurova,

Thank you for informing me about the change of dates. Although I was initially a little disappointed, as I had arranged my summer around a July camp, I fully understand that the buildings must be safe for everyone.

I am pleased to confirm that I will be able to attend from 1 to 14 August, so there will be no need for a refund.

Of all the activities on offer, I am most looking forward to the conversation sessions with native speakers, since speaking is my weakest skill and I am preparing for the Multilevel exam. I am also excited about the mountain hike, which sounds like a wonderful opportunity to practise English outside the classroom while getting to know the other participants.

I look forward to seeing you in August.

Kind regards,

Ozoda Nurullaeva$zp$, 138),
($zp$m33-the-swimming-pool-closes-for-cleaning$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Behzod,

Our pool is closing for two weeks in February. We can swim at the Olympic Sports Complex for free, but only from 7 to 9 in the morning. That's too early for me! I think I'll go running instead. What will you do?

Bye,

Shoxrux$zp$, 47),
($zp$m33-the-swimming-pool-closes-for-cleaning$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Behzod,

Our pool's shutting for two weeks from 5 February. They've arranged free swimming at the Olympic complex, but only from seven till nine in the morning, which is hopeless for night owls like me. I'll probably just go running instead. Are you going to brave the early starts?

Shoxrux$zp$, 51),
($zp$m33-the-swimming-pool-closes-for-cleaning$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Sharipov,

Thank you for your email about the closure. I understand that the pool needs cleaning, and I am happy that you found another pool for us.

Unfortunately, this arrangement does not suit me. I start work at 8 a.m., and the Olympic Sports Complex is far from my office, so I cannot swim there in the morning. I usually swim in the evening after work, and I think many other members do too.

Could you ask the complex to give members some evening hours too, for example from 7 to 9 p.m.? If this is not possible, maybe you could add two extra weeks to our membership at no cost. This would be fair for people who cannot swim during the closure.

Yours sincerely,

Shoxrux Bakirov$zp$, 129),
($zp$m33-the-swimming-pool-closes-for-cleaning$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Sharipov,

Thank you for letting members know about the closure well in advance, and for arranging access to another pool. It is clear that you have tried to minimise the disruption.

Unfortunately, the arrangement is not practical for me. My working day starts at eight, and the Olympic Sports Complex is on the opposite side of the city from my office, so an early swim is simply not possible. I suspect a large number of members, who usually swim in the evenings, are in the same position.

If possible, it would be worth asking the complex to set aside an evening slot for our members as well. Failing that, extending everyone's membership by two weeks would be a fair way of compensating those unable to swim during the closure.

Yours sincerely,

Shoxrux Bakirov$zp$, 135),
($zp$m34-the-chess-tournament-moves-online$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sanjar,

Did you hear? The chess tournament will be online this year. I'm not very happy, because I like to see my opponent across the table. But I'll still play, because I've practised a lot. Are you going to take part? Maybe we can practise online together this week.

Bye,

Azamat$zp$, 52),
($zp$m34-the-chess-tournament-moves-online$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sanjar,

So the tournament is going online this year. I can't say I'm thrilled, since half the fun is the atmosphere in the hall. Still, I've been preparing for months, so I'm not going to pull out now. Fancy a few practice games online this weekend to get used to it?

Azamat$zp$, 53),
($zp$m34-the-chess-tournament-moves-online$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Ahmedov,

Thank you for your email about the tournament. To be honest, I am a little disappointed, because I prefer playing face to face. I enjoy meeting other players and talking about our games after the match. However, I understand that it is difficult to find a hall.

I will still take part in the tournament, because I have been practising for it for a long time.

To make the online tournament fair, players could turn on their cameras during the games, so the judges can see that nobody is using a computer to help them. To make it more enjoyable, you could show the top games live on the internet with comments from a strong player. After the tournament, we could all meet in a cafe for the prize-giving.

Best regards,

Azamat Ruziev$zp$, 136),
($zp$m34-the-chess-tournament-moves-online$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Ahmedov,

Thank you for explaining why the tournament has to move online. I must admit I share the disappointment of those who prefer playing face to face, as the atmosphere of a real tournament hall is hard to recreate on a screen.

Nevertheless, I will certainly still take part, as I have been preparing for this event for several months.

Fairness is likely to be the main concern, since it is much easier to cheat online. Requiring players to keep their cameras and microphones on throughout each game would reduce this risk considerably. To make the event more enjoyable, the top boards could be streamed live with commentary from a strong club player. Finally, holding the prize-giving in person afterwards would give members the social side they will otherwise miss.

Kind regards,

Azamat Ruziev$zp$, 136),
($zp$m35-the-theatre-group-needs-new-actors$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Madina,

We have a new play! It's a comedy called "The Lost Key". I want to try for one of the main roles this time, because last year I only helped with the lights. Rehearsals are on Tuesdays and Thursdays. Will you act too?

Love,

Zulfiya$zp$, 47),
($zp$m35-the-theatre-group-needs-new-actors$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Madina,

Have you heard about the spring play? It's a comedy called "The Lost Key", and this time I'm determined to audition for a proper role rather than hiding behind the lights. Rehearsals are on Tuesday and Thursday evenings. Are you going to audition, or are you sticking with costumes?

Zulfiya$zp$, 52),
($zp$m35-the-theatre-group-needs-new-actors$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Yunusova,

Thank you for your email about the new play. I am very excited, because I love comedies.

This year I would like to act. Last year I helped with the lights, and I learned a lot, but now I feel more confident and I want to try something new. I think acting will also help me to speak better in front of people. I am free on Tuesday and Thursday evenings, so I can come to every rehearsal.

To get a bigger audience, we could make short funny videos from the rehearsals and share them on Instagram and Telegram. We could also give cheaper tickets to students and families. Finally, we could put posters in cafes and universities near the theatre.

Best wishes,

Zulfiya Qosimova$zp$, 128),
($zp$m35-the-theatre-group-needs-new-actors$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Yunusova,

I was delighted to hear that we will be performing a comedy this spring, and I would very much like to audition for an acting role.

Having worked on the lighting for last year's production, I now have a good understanding of how a show comes together. However, I feel ready to step onto the stage myself. Acting is something I have always wanted to try, and I believe it would also help me become more confident when speaking in public. I can attend every Tuesday and Thursday rehearsal.

To attract a bigger audience, we could post short behind-the-scenes clips on social media in the weeks before the opening night. Offering discounted family tickets and partnering with local universities to reach students would also help fill the seats.

Kind regards,

Zulfiya Qosimova$zp$, 135),
($zp$m36-your-company-plans-a-team-trip$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Shirin,

Did you see Dilnoza's email about the team trip? I really hope we go to the mountains! The air is fresh, and we can walk and have a picnic. Samarkand is beautiful, but it's too far for one day. Which one do you want?

See you tomorrow,

Mohinur$zp$, 50),
($zp$m36-your-company-plans-a-team-trip$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Shirin,

A team trip in May! I'm voting for the mountains. A day of fresh air and a decent walk is exactly what we need after the year we've had. Samarkand would be lovely, but spending six hours on a bus sounds exhausting. What are you leaning towards?

Mohinur$zp$, 50),
($zp$m36-your-company-plans-a-team-trip$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Alimova,

Thank you for your email about the team trip. I think it is a wonderful way to thank everyone.

I would prefer the trip to the mountains. It is not far from the city, so we will not spend too much time travelling. Also, after a year in the office, it would be nice to spend a day in nature with fresh air. Samarkand is very interesting, but I think it is too far for one day.

For activities, we could go on an easy walk in the morning, so everyone can join. After that, we could have a picnic with plov. In the afternoon, team games like volleyball or a treasure hunt would be fun and help us get to know each other better.

Best regards,

Mohinur Ismatova$zp$, 132),
($zp$m36-your-company-plans-a-team-trip$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Alimova,

Thank you for organising a team trip. It is a thoughtful way to recognise everyone's hard work this year.

Of the three options, I would favour a day in the mountains. Because they are only about two hours from the city, we would avoid a long and tiring journey, which would be the main drawback of visiting Samarkand in a single day. More importantly, after months spent in front of screens, a day outdoors would give everyone a genuine break.

As for activities, a gentle morning walk would allow colleagues of all fitness levels to take part. This could be followed by a shared lunch outdoors and, in the afternoon, some light team games, such as a treasure hunt. Activities like these would help colleagues from different departments get to know one another better.

Kind regards,

Mohinur Ismatova$zp$, 141),
($zp$m37-the-cafe-changes-its-loyalty-programme$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Kamila,

Bean & Leaf is stopping the paper cards! They will have an app instead. I have eight stamps on my card, and I can't use them in the app. That's not fair! Let's go there this week and use our cards before they finish.

Bye,

Shahlo$zp$, 47),
($zp$m37-the-cafe-changes-its-loyalty-programme$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Kamila,

Bean & Leaf is replacing the stamp cards with an app, and here's the annoying part: our old stamps won't count. I'm one coffee away from a free one! We should definitely go this week and use them up before the change. Are you free on Wednesday?

Shahlo$zp$, 49),
($zp$m37-the-cafe-changes-its-loyalty-programme$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Bean & Leaf Team,

Thank you for your email about the new app. I have been a regular customer for two years, and I usually buy coffee from you every morning.

I think an app is a modern idea, but I am not happy that the stamps on old cards will be lost. I have eight stamps on my card now, so I am very close to a free drink. I think this is unfair to loyal customers. Maybe you could give everyone one free drink when they download the app.

In the new app, I would like to order my coffee before I arrive, so I do not need to wait in the queue. It would also be nice to get a free drink on my birthday.

Best regards,

Shahlo Ortiqova$zp$, 132),
($zp$m37-the-cafe-changes-its-loyalty-programme$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Bean & Leaf Team,

Thank you for letting me know about the new loyalty app. As someone who has bought coffee from you almost every morning for two years, I have mixed feelings about the change.

While an app is a sensible step, I was disappointed to learn that stamps on existing cards will simply be lost. Many regular customers, myself included, are only one or two drinks away from a free one, so this feels like a poor way to thank loyal customers. Perhaps you could honour completed or nearly completed cards until the end of the month, or offer a free drink to anyone who downloads the app.

As for features, the option to order ahead and skip the queue would be extremely useful at busy times. A birthday reward would also be a nice personal touch.

Kind regards,

Shahlo Ortiqova$zp$, 143),
($zp$m38-the-online-learning-platform-starts-charging$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Asadbek,

LearnUp won't be free from March! We'll have to pay 60,000 so'm a month. I'm not sure I want to pay, because I only use it two or three times a week. I think I'll finish my Python course this month. What will you do?

Bye,

Sherali$zp$, 49),
($zp$m38-the-online-learning-platform-starts-charging$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Asadbek,

Did you get the email from LearnUp? They're bringing in a 60,000 a month subscription from March. I can see why, but it's a lot for something I only use now and then. I'm going to rush through my Python course before the deadline. Are you going to pay?

Sherali$zp$, 52),
($zp$m38-the-online-learning-platform-starts-charging$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear LearnUp Team,

Thank you for your email about the new subscription. I have used your platform for one year, and it has helped me a lot with programming.

I understand that you need money to pay teachers and make better courses. However, 60,000 so'm a month is quite expensive for students like me. Many people use your platform because it is free, so I think you may lose a lot of users.

To make the subscription more attractive, you could offer a cheaper price for students, or a yearly plan with a big discount. It would also help if users could pay for only one course, not for everything. Finally, a free trial week would let people see if the courses are worth the money.

Best regards,

Sherali Mamatkulov$zp$, 130),
($zp$m38-the-online-learning-platform-starts-charging$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear LearnUp Team,

Thank you for explaining the reasons behind the new subscription. Having used LearnUp for a year to study programming, I appreciate the quality of your courses and understand that teachers need to be paid fairly.

That said, I am concerned that 60,000 so'm a month may be beyond the reach of many of your users, a large number of whom are students. Since the platform's popularity has been built on free access, a sudden change of this kind risks driving people towards free alternatives.

To make the subscription more appealing, you might consider a discounted rate for students, as well as an annual plan that works out cheaper per month. Allowing users to buy single courses would also suit those who only need one skill. Finally, offering a free week would let learners judge the value for themselves.

Kind regards,

Sherali Mamatkulov$zp$, 145),
($zp$m39-volunteers-for-the-book-fair$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Durdona,

The International Book Fair is in Tashkent in September, and they need volunteers! We can welcome visitors or help at children's events. We also get a free book and a certificate. You love books more than anyone, so please come with me!

Love,

Mavluda$zp$, 46),
($zp$m39-volunteers-for-the-book-fair$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Durdona,

The International Book Fair is coming to Tashkent from 10 to 14 September, and they're looking for volunteers. You get a free book and a certificate, but honestly, just being surrounded by books for five days sounds like heaven. You're the biggest bookworm I know. Shall we sign up together?

Mavluda$zp$, 53),
($zp$m39-volunteers-for-the-book-fair$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Bakhromov,

I am writing because I would like to volunteer at the International Book Fair.

I would like to translate for foreign guests. My English is at B2 level, and I can also speak Russian well. Last year I helped foreign visitors at a festival in my city, so I have some experience. I think I would be good at this job because I am friendly and patient, and I enjoy meeting new people.

For the children's events, you could organise a reading corner where volunteers read short stories aloud. Children could also draw pictures of their favourite book characters, and the best pictures could win small prizes. Another idea is a quiz about famous fairy tales.

I hope to hear from you soon.

Best regards,

Mavluda Rahimova$zp$, 130),
($zp$m39-volunteers-for-the-book-fair$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Bakhromov,

I would be delighted to volunteer at this year's International Book Fair.

I would be most useful as a translator for foreign guests. I speak English at an upper-intermediate level and am fluent in Russian, and I gained some relevant experience last summer helping international visitors at a cultural festival. I enjoy meeting people from different backgrounds, and I believe I can stay calm and helpful even when things get busy.

As for the children's events, a storytelling corner where volunteers read aloud in different languages could introduce young visitors to books from around the world. A drawing competition based on favourite characters would also keep younger children engaged, while older ones might enjoy a short quiz about well-known fairy tales.

I look forward to hearing from you.

Kind regards,

Mavluda Rahimova$zp$, 135),
($zp$m40-a-tree-planting-day$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Ulugbek,

On 20 March our club is planting 500 trees near the city park! It will be hard work, but I think it will be fun too. And it's good for our city, because we need more green places. Would you like to come with me?

See you,

Elbek$zp$, 50),
($zp$m40-a-tree-planting-day$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Ulugbek,

Our environmental club is planting 500 trees along the new road by the park on 20 March. It's a chance to do something that will still be there in fifty years, which I find quite exciting. Fancy getting your hands dirty for a good cause? I'd love the company.

Elbek$zp$, 52),
($zp$m40-a-tree-planting-day$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Jurayev,

Thank you for your email. I think the tree-planting day is a great idea, because our city needs more trees, especially in summer when it is very hot.

I would like to help take care of the young trees during the summer. I live very close to the park, so I can come two or three times a week to water them. I think this job is very important, because many young trees die if nobody looks after them.

To get more students involved, we could visit schools and universities and talk about the project. We could also give each student a small sign with their name to put next to their tree. Finally, we could share photos of the day on Telegram and Instagram.

Best regards,

Elbek Sodiqov$zp$, 132),
($zp$m40-a-tree-planting-day$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Jurayev,

I was very pleased to hear about the tree-planting day, and I would be glad to help.

Although planting itself is rewarding, I would prefer to take responsibility for looking after the young trees during the summer. In my experience, this is where many projects fail, since newly planted trees often die in the heat if they are not watered regularly. As I live only five minutes from the park, I could easily water them several times a week.

To get more students involved, it might be worth giving short talks at local schools and universities. Allowing each student to adopt a tree, marked with a small name tag, would give them a personal reason to return. Sharing progress photos on social media throughout the year would also keep interest alive.

Kind regards,

Elbek Sodiqov$zp$, 138),
($zp$m41-the-dance-teacher-is-leaving$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Nargiza,

Did you hear that Ms Diana is leaving? I'm so sad, because she is the best teacher I've ever had. And classes will be on Friday now! I usually visit my grandparents on Fridays, so it's difficult for me. Can you come on Fridays?

Love,

Iroda$zp$, 48),
($zp$m41-the-dance-teacher-is-leaving$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Nargiza,

I've just read that Ms Diana is moving abroad. I'm heartbroken! She's the reason I fell in love with dancing. To make matters worse, classes are moving to Friday evenings, which clashes with my family dinners. I'm not sure what to do yet. Will Fridays work for you?

Iroda$zp$, 51),
($zp$m41-the-dance-teacher-is-leaving$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Holmatova,

Thank you for your email. I am very sad that Ms Diana is leaving, because she is a wonderful teacher. Please tell her that we will miss her.

Unfortunately, Friday evening is not very good for me, because I often visit my family at the end of the week. However, I love dancing, so I will try to come. Maybe you could also have a Saturday morning class for people who cannot come on Fridays.

I hope the new teacher will continue the modern dance style that Ms Diana taught us. I would also like the teacher to focus on more difficult moves, because many of us have been dancing for two years now. A small show at the end of the year would also be great.

Best regards,

Iroda Mamatova$zp$, 134),
($zp$m41-the-dance-teacher-is-leaving$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Holmatova,

I was very sorry to hear that Ms Diana is leaving. Her energy and patience have made a real difference to all of us, and I would be grateful if you could pass on my thanks and best wishes.

As for the new timetable, Friday evenings are rather inconvenient for me, as I usually have family commitments at the end of the week. I will do my best to attend, but perhaps you could consider adding a Saturday morning class as an alternative.

I would hope the new teacher keeps the modern style we have grown used to, while introducing more challenging choreography, since most of the group are no longer beginners. Working towards an end-of-year performance would also give everyone something to aim for.

Kind regards,

Iroda Mamatova$zp$, 132),
($zp$m42-the-student-magazine-needs-writers$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Madina,

"Campus Voice" is looking for new writers! You love writing, so I think you should apply. You could write about travel, because you always tell such interesting stories about your trips. I'm going to apply too, for the technology section. Let's do it together!

Bye,

Jasur$zp$, 48),
($zp$m42-the-student-magazine-needs-writers$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Madina,

Did you see "Campus Voice" is looking for new writers? You have to apply! Your travel stories are always the best part of our conversations, so you'd be perfect for that section. I'm thinking of trying for technology myself. It'd be great to be on the team together.

Jasur$zp$, 51),
($zp$m42-the-student-magazine-needs-writers$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Salimov,

I am writing because I would like to join "Campus Voice" as a writer next term.

I am most interested in technology. I study computer science, and I read technology news every day. I would like to explain new technology to students in simple words, so everyone can understand it.

My first article would be about free apps that can help students study better. For example, there are good apps for learning languages, making notes and planning your time. I would test five apps and write about the good and bad points of each one.

I want to join the team because I enjoy writing and I want to improve my skills. I also think it is a great way to meet new people at university.

Best regards,

Jasur Ahmadov$zp$, 133),
($zp$m42-the-student-magazine-needs-writers$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Salimov,

I would like to apply to write for "Campus Voice" next term.

The section that appeals to me most is technology. As a computer science student, I follow developments in the field closely, and I believe there is a real need for articles that explain new technology to students without relying on jargon.

For my first piece, I would review five free apps designed to help students organise their studies, from note-taking tools to time planners. Having tested each one over a couple of weeks, I would give readers an honest view of what works and what does not.

I am keen to join the team because writing regularly for an audience would push me to improve, and I would welcome the chance to contribute something useful to university life.

Kind regards,

Jasur Ahmadov$zp$, 137),
($zp$m43-the-hiking-trip-changes-its-destination$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Bahodir,

The trip is going to Zaamin now, not Chimgan! I've never been to Zaamin, so I'm excited. But the bus leaves at 5 a.m. That's so early! And it costs 30,000 more. I'm still coming. Are you? Don't forget your warm jacket!

See you,

Firuz$zp$, 47),
($zp$m43-the-hiking-trip-changes-its-destination$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Bahodir,

Change of plan: we're heading to Zaamin instead of Chimgan, since the road's closed. I've always wanted to see Zaamin, so I'm quite pleased, although a 5 a.m. start is brutal. It's 30,000 extra too, but I think it'll be worth it. Are you still in?

Firuz$zp$, 49),
($zp$m43-the-hiking-trip-changes-its-destination$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Aliyev,

Thank you for your email about the change. I am still coming on the trip.

I am happy about the new place, because I have never been to Zaamin and I have heard that it is very beautiful. However, 5 a.m. is very early, and the extra 30,000 so'm is a lot for some members, especially students.

I have a few suggestions. Because we leave so early, maybe we could have breakfast on the bus, or stop at a cafe on the way. Also, Zaamin is high in the mountains, so please remind everyone to bring warm clothes and good shoes. Finally, it would be nice to have a local guide who can tell us about the history and nature of the park.

Best regards,

Firuz Rakhimov$zp$, 130),
($zp$m43-the-hiking-trip-changes-its-destination$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Aliyev,

Thank you for letting us know about the change of destination. I am pleased to confirm that I will still be joining the trip.

Although the early start is far from ideal, I am genuinely excited about visiting Zaamin, which I have heard is one of the most beautiful parks in the country. My only concern is the additional cost, which may discourage some students from coming. Perhaps the club could cover part of the difference from its own funds.

As for suggestions, given the 5 a.m. departure, a short breakfast stop on the way would be very welcome. It would also be wise to remind everyone that temperatures in Zaamin can be much lower than in the city. Finally, hiring a local guide would make the day far more informative.

Kind regards,

Firuz Rakhimov$zp$, 138),
($zp$m44-the-concert-moves-to-a-new-venue$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Lola,

The concert is moving to the Humo Arena because they sold so many tickets! It starts at eight now. I'm happy because the arena is bigger, but I'm worried we won't be close to the stage. Let's go early to get good places. See you there!

Love,

Kamila$zp$, 50),
($zp$m44-the-concert-moves-to-a-new-venue$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Lola,

Our concert's been moved to the Humo Arena, since it's practically sold out. Good for the band, I suppose, but I'm a bit worried we'll lose our front-row seats. It starts an hour later too, at eight. Shall we meet for dinner beforehand and head over together?

Kamila$zp$, 50),
($zp$m44-the-concert-moves-to-a-new-venue$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear TicketGo Team,

Thank you for your email about the concert on 18 October. I will still go to the concert, because I have waited for it for a long time.

However, I am a little worried about my seat. I bought my ticket in July, and I chose a seat in the second row because I wanted to be close to the band. I paid more for this seat, so I hope I will get a similar place in the arena.

Also, the new start time is a problem for me. The concert will finish late, and it may be difficult to get home by public transport. Could you please ask the city to have extra buses after the concert?

I look forward to your reply.

Yours faithfully,

Kamila Saidova$zp$, 131),
($zp$m44-the-concert-moves-to-a-new-venue$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear TicketGo Team,

Thank you for informing me about the change of venue. I am delighted that the concert has proved so popular, and I will certainly still be attending.

However, I do have a concern about my seat. I booked a place in the second row as soon as tickets went on sale, paying a premium to be close to the stage. I would therefore expect to be given an equivalent seat in the arena, rather than one allocated at random.

The later start time also raises a practical issue. As the concert will now end well after eleven, many fans who rely on public transport may struggle to get home. It would be helpful if you could work with the city to arrange additional buses or extended metro hours that evening.

I look forward to your confirmation.

Yours faithfully,

Kamila Saidova$zp$, 143),
($zp$m45-your-holiday-plans-have-changed$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sevara,

Bad news about our trip! The flight is at 6 a.m. now, so we must leave home at 3 a.m. And they moved us to a hotel which is 30 minutes from the centre. I'm really angry. I'm going to write to the agency. What do you think we should do?

Shahnoza$zp$, 54),
($zp$m45-your-holiday-plans-have-changed$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sevara,

I'm afraid our Istanbul trip has hit a snag. They've moved our flight to 6 a.m. and switched us to a hotel half an hour from the centre. I'm fuming, to be honest. I'm going to ask for a better hotel or a discount. Do you agree?

Shahnoza$zp$, 50),
($zp$m45-your-holiday-plans-have-changed$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Silk Way Travel,

Thank you for your email about my trip. I must say that I am very disappointed with these changes.

The new flight time is a big problem. To be at the airport at 4 a.m., I will need to leave home at 3 a.m., so I will be very tired on the first day of my holiday. Also, I chose the first hotel because it was in the city centre, near all the famous places. A hotel 30 minutes away will mean spending a lot of time and money on taxis.

I do not want to cancel, because I have already planned everything. However, I would like you to find me a hotel in the city centre. If this is not possible, I think I should get a discount.

Yours faithfully,

Shahnoza Rahmatova$zp$, 137),
($zp$m45-your-holiday-plans-have-changed$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Silk Way Travel,

Thank you for informing me about the changes to my trip. However, I have to say I am far from satisfied with them.

The new departure time means leaving home in the middle of the night, which will effectively cost me the first day of my holiday. More importantly, I chose the original hotel specifically for its central location. Staying half an hour outside the centre will add considerable travel costs and time to every day of the trip.

Since I have already arranged time off work and made other plans, I would prefer not to cancel. Instead, I would ask you to find me an alternative hotel in the city centre. Should that prove impossible, I believe a partial refund would be a fair way to make up for the inconvenience.

Yours faithfully,

Shahnoza Rahmatova$zp$, 140),
($zp$m46-new-rules-in-the-computer-lab$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Bekzod,

Did you see the new rules for the computer lab? We have to book a computer one day before, and we can't bring food. Also, it closes at six now! I understand the food rule, but six o'clock is too early. Where will we do our projects?

Bye,

Otabek$zp$, 51),
($zp$m46-new-rules-in-the-computer-lab$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Bekzod,

Have you seen the new computer lab rules? Booking a day in advance, no food or drinks, and closing at six. The food ban makes sense with the new computers, but the early closing is a real blow, especially with our project deadline coming up. Any ideas?

Otabek$zp$, 50),
($zp$m46-new-rules-in-the-computer-lab$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Valiev,

Thank you for your email about the new rules. I think some of them are fair, but others will be difficult for students.

I agree that food and drinks should not be allowed, because the new computers are expensive. Booking online is also a good idea, but one day before is too early. Sometimes we need a computer quickly, for example when a teacher gives us a task in class. Maybe booking on the same day would be better.

The biggest problem is the new closing time. Many students have classes until 5 p.m., so they will only have one hour to use the lab. I suggest keeping the lab open until 8 p.m. at least three days a week, especially before exams.

Best regards,

Otabek Nurmatov$zp$, 130),
($zp$m46-new-rules-in-the-computer-lab$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Valiev,

Thank you for explaining the reasons behind the new computer lab rules. While I understand the need to protect the new equipment, I believe some of the changes may cause unnecessary difficulties.

The ban on food and drinks seems entirely reasonable. However, requiring students to book a day in advance is rather inflexible, since assignments often come up at short notice. Allowing same-day bookings, with a few computers kept free for walk-in use, would be a fairer solution.

My main concern is the earlier closing time. As many students have lectures until five, they would have just one hour to use the lab. I would strongly suggest keeping it open until eight on at least some days, particularly in the weeks before deadlines and exams.

Kind regards,

Otabek Nurmatov$zp$, 132),
($zp$m47-the-office-canteen-closes-for-renovation$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sherzod,

Did you read the email? The canteen is closed in November, but we get lunch vouchers for two cafes. I think it's nice, because we can try new food. But the cafes are small, so maybe they will be busy. Shall we go together at twelve?

See you,

Murod$zp$, 51),
($zp$m47-the-office-canteen-closes-for-renovation$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sherzod,

So the canteen's closing for the whole of November, but we're getting 30,000 a day in lunch vouchers. Not bad at all! My only worry is that the two cafes will be packed at one o'clock. Shall we beat the rush and go at twelve?

Murod$zp$, 48),
($zp$m47-the-office-canteen-closes-for-renovation$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Nasriddinov,

Thank you for your email about the canteen. I think the lunch vouchers are a very good idea, and I am happy that the company is helping us.

However, I am worried about one thing. The two cafes are quite small, so at lunchtime there may be long queues. Our lunch break is only one hour. Maybe you could add a third cafe, or allow staff to take lunch at different times.

In the new canteen, I would like to see more healthy food, like salads and soups, and also some vegetarian dishes. It would be great to have a quiet area where we can relax after eating. Finally, a coffee machine would be very useful.

Best regards,

Murod Ergashev$zp$, 123),
($zp$m47-the-office-canteen-closes-for-renovation$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Nasriddinov,

Thank you for keeping us informed about the canteen renovation. The lunch voucher scheme is a generous solution, and I am sure most colleagues will appreciate it.

That said, I do have one practical concern. Both cafes are fairly small, and with several hundred employees using them at the same time, long queues seem inevitable. To avoid this, it might help to add a third cafe to the scheme or to encourage teams to stagger their lunch breaks.

As for the new canteen, I would welcome a wider range of healthy options, including fresh salads and vegetarian dishes. A quiet seating area where staff could take a proper break away from their desks would also make a real difference, as would a good coffee machine.

Kind regards,

Murod Ergashev$zp$, 132),
($zp$m48-the-supermarket-stops-free-plastic-bags$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Shirin,

GreenMart won't give free plastic bags from January! We have to bring our own bags or buy one for 5,000 so'm. I think it's a good idea, because there is too much plastic everywhere. Don't forget your bag next time we go shopping!

Love,

Dilfuza$zp$, 47),
($zp$m48-the-supermarket-stops-free-plastic-bags$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Shirin,

GreenMart is finally scrapping free plastic bags in January. I'm all for it, to be honest. Every time I see bags caught in the trees, it drives me mad. It'll take some getting used to, so let's remind each other to bring our own bags when we shop.

Dilfuza$zp$, 51),
($zp$m48-the-supermarket-stops-free-plastic-bags$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear GreenMart Team,

Thank you for your email. I think your decision is very good. Plastic bags are a big problem in our city. We can see them on the streets, in parks and in rivers, so I am happy that you are doing something about it.

However, some customers may forget their bags, especially at the beginning. Maybe you could give a free reusable bag to regular customers in January, so people can get used to the change.

I also have some other ideas. You could sell more fruit and vegetables without plastic packaging. You could also put recycling bins near the entrance for bottles and paper. Finally, you could give a small discount to people who bring their own bags.

Best wishes,

Dilfuza Yusupova$zp$, 126),
($zp$m48-the-supermarket-stops-free-plastic-bags$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear GreenMart Team,

I was pleased to read about your decision to stop giving out free plastic bags. Plastic waste has become a visible problem in our city, and it is encouraging to see a local business taking responsibility.

That said, the change may be difficult for some customers at first. Offering a free reusable bag to regular shoppers during the first month could help people adjust and would build goodwill towards the new policy.

There are also other steps you could take. Selling more fruit and vegetables loose, rather than wrapped in plastic, would reduce waste considerably. Placing recycling points for bottles and paper at the entrance would make recycling more convenient. Finally, a small discount for customers who bring their own bags would reward good habits.

Kind regards,

Dilfuza Yusupova$zp$, 132),
($zp$m49-plans-for-the-neighbourhood-park$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Akmal,

The council wants to change our park! There are two plans: a skate park or a quiet garden with a fountain. I prefer the garden, because my grandparents go there every evening and they need a quiet place to sit. Which one do you like?

Bye,

Bunyod$zp$, 49),
($zp$m49-plans-for-the-neighbourhood-park$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Akmal,

The council's asking us to choose between a skate park and a quiet garden for the park. I'm leaning towards the garden, since it's mostly older people and young families who use it. I know you love skating, though, so I'm curious which you'll vote for.

Bunyod$zp$, 49),
($zp$m49-plans-for-the-neighbourhood-park$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Sir or Madam,

Thank you for asking residents about the park. I prefer the plan for a quiet garden.

I think the garden is better for most people in our area. Many elderly people and young mothers with babies use the park every day. They need benches, shade and a calm place to relax. A skate park would be noisy, and only a small number of teenagers would use it.

However, I understand that young people also need places to spend their free time. Maybe the council could build a skate park in another area, for example near the sports stadium, where noise is not a problem.

I also have one more idea. It would be good to have more lights in the park, because in winter it gets dark early.

Yours faithfully,

Bunyod Toshmatov$zp$, 136),
($zp$m49-plans-for-the-neighbourhood-park$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Sir or Madam,

Thank you for consulting residents on the future of the park. Having considered both options, I would support the creation of a quiet garden.

The park is mainly used by elderly residents and parents with young children, who would benefit most from shaded benches and a peaceful atmosphere. A skate park, by contrast, would serve a relatively small group and could generate considerable noise late into the evening, which may lead to complaints from nearby homes.

Nevertheless, I recognise that teenagers need somewhere to go, so I would encourage the council to consider building a skate park elsewhere, perhaps next to the sports stadium, where it would not disturb residents.

Finally, I would suggest improving the lighting along the main paths, as the park currently feels unsafe after dark.

Yours faithfully,

Bunyod Toshmatov$zp$, 137),
($zp$m50-the-cooking-school-has-a-new-chef$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Nilufar,

Taste Academy has a new chef from Italy! She will teach pasta, desserts and healthy cooking. I want to take the pasta course, because I love Italian food. I get a discount because I studied there before. Do you want to join me? It will be fun!

Love,

Gulnoza$zp$, 51),
($zp$m50-the-cooking-school-has-a-new-chef$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Nilufar,

Guess what? Taste Academy has hired a chef from Italy, and she's running a pasta course in spring. Since I'm a former student, I get 20 per cent off. Fresh pasta has always been on my wish list. Why don't you sign up too? We could practise together afterwards.

Gulnoza$zp$, 52),
($zp$m50-the-cooking-school-has-a-new-chef$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Taste Academy,

Thank you for your email. I really enjoyed my course at your school last year, so I am happy to hear about the new chef.

I would like to take the Italian pasta course. I love Italian food, but I have never made fresh pasta at home, and I would like to learn the real way from an Italian chef. I also want to cook something special for my family.

I have a few questions about the course. First, what time are the lessons, and on which days? I work until 6 p.m., so evening lessons would be best for me. Second, do I need to bring any ingredients or equipment? Finally, can my friend also get a discount if she joins with me?

Best regards,

Gulnoza Rasulova$zp$, 131),
($zp$m50-the-cooking-school-has-a-new-chef$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Taste Academy team,

Thank you for letting me know about your new courses. Having thoroughly enjoyed my previous course with you, I was delighted to hear that you will be welcoming a chef from Italy.

I would be most interested in the Italian pasta course. Although I cook Italian dishes at home quite often, I have always relied on dried pasta, and learning to make it from scratch under the guidance of a professional would be a real treat.

Before I register, I would be grateful if you could clarify a few points. Could you tell me on which days and at what times the lessons will take place, as I would need evening classes? I would also like to know whether ingredients are included in the price. Finally, is the discount available to a friend who would join me?

Kind regards,

Gulnoza Rasulova$zp$, 145),
($zp$m51-the-gardening-club-needs-a-new-place$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Hulkar,

Did you hear the bad news? Our garden land is sold, and we have to leave in September! I'm so upset, because we worked there for three years. My tomatoes are almost ready! I hope they find a new place soon. Do you know any good places?

Love,

Mahliyo$zp$, 51),
($zp$m51-the-gardening-club-needs-a-new-place$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Hulkar,

I've just read that our garden's been sold and we have to be out by the end of September. I'm devastated, after all the work we've put in. I'm trying to think of somewhere we could move to. Any ideas? It would be awful to lose everything.

Mahliyo$zp$, 50),
($zp$m51-the-gardening-club-needs-a-new-place$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Ms Karimova,

Thank you for your email. I was very sad to hear the news. Our garden is a special place for me, and I have made many friends there.

I have an idea for a new place. There is a school near my house with a big empty area behind the sports field. Maybe we could ask the head teacher if we can use it. The students could help us and learn about gardening too.

About our plants, I think we should move the fruit trees and flowers carefully in autumn. We could pick the vegetables before September and give some of them to families who need them. Members could also take some plants home until we find a new place.

Best wishes,

Mahliyo Turgunova$zp$, 127),
($zp$m51-the-gardening-club-needs-a-new-place$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Ms Karimova,

I was saddened to hear that our garden has been sold. Over the past three years it has become far more than a place to grow vegetables. It is where many of us have formed lasting friendships.

As for a new location, the secondary school near my home has a large unused plot behind its sports field. If we approached the head teacher, I believe the school might welcome a partnership, especially if we offered to involve the pupils in gardening lessons.

Regarding our existing plants, I would suggest harvesting all the vegetables before September and donating any surplus to local families in need. The fruit trees and perennials could be carefully moved in autumn, and members could look after smaller plants at home until we find a new site.

Kind regards,

Mahliyo Turgunova$zp$, 137),
($zp$m52-host-families-needed-for-exchange-students$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Doniyor,

A group of German students is coming to our city in September, and they need host families. I really want to take part! It's a great chance to practise English and make a new friend. My parents say yes too. Maybe your family could host one too?

Bye,

Abdulaziz$zp$, 51),
($zp$m52-host-families-needed-for-exchange-students$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Doniyor,

Twenty German students are coming to stay in September, and they're looking for host families. I've already persuaded my parents to sign up! It's the perfect opportunity to practise my English and show someone what our culture is really like. Why don't you suggest it to your family?

Abdulaziz$zp$, 51),
($zp$m52-host-families-needed-for-exchange-students$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Iskandarov,

I am writing because my family would like to host a student from Germany.

There are five people in my family: my parents, my two younger sisters and me. We live in a large house with a garden, and the student will have their own room. My parents speak a little English, and I speak English quite well, so communication will not be a problem.

To help the student enjoy their stay, we would cook traditional Uzbek food, like plov and manti, and teach them how to make it. At the weekend, we could take them to the Old City and the Chorsu Bazaar. We would also invite them to a family wedding, which is a big part of our culture.

Yours sincerely,

Abdulaziz Rasulov$zp$, 128),
($zp$m52-host-families-needed-for-exchange-students$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Iskandarov,

I would like to offer to host one of the German students in September.

I live with my parents and two younger sisters in a spacious house with a large garden, and our guest would have a private room. Although my parents speak only a little English, I am fairly fluent, so I could help with communication whenever necessary.

Above all, we would want our guest to experience everyday Uzbek life rather than just the tourist sights. My mother would be delighted to teach them how to cook traditional dishes such as plov, and we would take them to Chorsu Bazaar and the Old City at the weekend. If the timing allows, they could even join us at a family celebration, which would give them a real insight into our hospitality.

Yours sincerely,

Abdulaziz Rasulov$zp$, 138),
($zp$m53-sports-day-moves-to-saturday$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Saidakbar,

Did you read the email? Sports day is on Saturday this year! I think it's good, because our families can come and watch. I want to run the 100 metres and play in the football match. What about you? Let's practise together after classes.

See you,

Ozodbek$zp$, 49),
($zp$m53-sports-day-moves-to-saturday$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Saidakbar,

Sports day's been moved to a Saturday this year, which actually works out well, since our parents can come along. I'm entering the 100 metres and the long jump, and I'm hoping to make the football team. Shall we start training after class next week? I need the practice!

Ozodbek$zp$, 52),
($zp$m53-sports-day-moves-to-saturday$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Tursunov,

Thank you for your email about sports day. I can take part on Saturday 14 May, and I am very happy that families can come to watch.

I would like to compete in the 100 metres race and the long jump. Last year I came third in the 100 metres, and I have been training hard since then. I would also like to play in the football match between groups.

I have a few ideas to make the day more enjoyable. You could organise some fun races for families, for example a race between parents and students. It would also be nice to have music and food stalls. Finally, all students who take part could get a small medal or certificate.

Best regards,

Ozodbek Sharipov$zp$, 128),
($zp$m53-sports-day-moves-to-saturday$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Tursunov,

Thank you for letting us know about the change of date. I am pleased to confirm that I will be able to take part on Saturday 14 May, and I think holding the event at the weekend is an excellent idea, as it will allow many more families to attend.

I would like to compete in the 100 metres and the long jump. Having finished third in the sprint last year, I am determined to improve on that result. I would also be keen to represent my group in the football tournament.

To make the day more memorable, you might include a few light-hearted events for families, such as a parent and student relay. Music and food stalls would add to the atmosphere, and certificates for every participant would encourage less sporty students to get involved.

Kind regards,

Ozodbek Sharipov$zp$, 143),
($zp$m54-new-booking-system-for-tennis-courts$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Akbar,

From next month we have to book the tennis courts in an app, and it costs 20,000 so'm an hour! Before, it was free. I think the app is useful, but the price is too high for us. Maybe we can play for one hour instead of two?

Bye,

Javlon$zp$, 52),
($zp$m54-new-booking-system-for-tennis-courts$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Akbar,

The tennis courts are moving to an app-based booking system next month. It'll certainly save us from waiting around for a free court, but they're also charging 20,000 an hour, which hurts. We might have to cut back to one session a week. What do you think?

Javlon$zp$, 50),
($zp$m54-new-booking-system-for-tennis-courts$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Sir or Madam,

Thank you for your email about the new booking system. I have played tennis at your courts twice a week for three years.

I think the app is a good idea. At the moment, we often wait a long time for a free court, so booking online will save time. I also like that young players can play for free.

However, 20,000 so'm per hour is quite expensive for people who play often. I play about eight hours a month, so it will be a lot of money for me. Maybe you could offer a monthly pass for regular players at a lower price. Also, some older players do not use smartphones, so please allow people to book by phone too.

Yours faithfully,

Javlon Hamidov$zp$, 129),
($zp$m54-new-booking-system-for-tennis-courts$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Sir or Madam,

Thank you for informing players about the new booking system. As someone who has played at your courts twice a week for several years, I would like to share my thoughts.

Booking through an app is a welcome change, since it should put an end to long waits for a free court. Free access for players under 18 is also an excellent way to encourage young people into the sport.

However, I feel the hourly fee of 20,000 so'm is rather high for regular players, many of whom may simply stop coming. A discounted monthly pass for frequent users would be a fairer option. I would also urge you to keep a telephone booking line, as a number of older players are not comfortable using smartphone apps.

Yours faithfully,

Javlon Hamidov$zp$, 135),
($zp$m55-the-language-exchange-club-meets-less-often$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sarvar,

The language club will meet only once a month now! I'm sad, because the weekly meetings helped me practise my English a lot. Four hours on a Sunday is also very long. I hope more people come back soon. Do you have any ideas?

Bye,

Bakhtiyor$zp$, 48),
($zp$m55-the-language-exchange-club-meets-less-often$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sarvar,

Have you heard the language club is cutting back to one meeting a month? It's a real shame, since those weekly chats did wonders for my speaking. A four-hour Sunday session sounds a bit much, too. I'm going to send some ideas to the organiser. Got any?

Bakhtiyor$zp$, 50),
($zp$m55-the-language-exchange-club-meets-less-often$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Nikita,

Thank you for your email. I am sorry to hear that fewer people are coming to the club. To be honest, I am a little disappointed about the change, because the weekly meetings helped me a lot with my speaking. Once a month is not enough to practise. Also, four hours is very long, and people may get tired.

I have some ideas to bring more members back. First, every meeting could have a different topic or activity, such as games, cooking or watching a short film, so it is more interesting. Second, we could advertise the club at universities and on Telegram. Finally, new members could bring a friend for free.

I hope the club will be popular again soon.

Best regards,

Bakhtiyor Ismoilov$zp$, 127),
($zp$m55-the-language-exchange-club-meets-less-often$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Nikita,

Thank you for explaining the reasons for the change. While I understand that falling numbers make weekly meetings hard to justify, I am concerned that meeting only once a month may make the problem worse. Regular practice is what makes a language exchange valuable, and members may lose interest altogether if they meet so rarely. Four hours in one go may also prove too tiring.

To bring members back, I would suggest giving each meeting a clear theme, such as a board game evening or a short film followed by a discussion. This would give people a reason to come beyond simple conversation. Promoting the club through university Telegram channels would also attract new members. Finally, a "bring a friend" evening could help the club grow naturally.

Kind regards,

Bakhtiyor Ismoilov$zp$, 133),
($zp$m56-volunteer-guides-for-the-film-festival$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Fotima,

The film festival needs volunteers in October! We can help foreign guests or work at the information desk. And we get free tickets to two films! You love films as much as I do, so let's apply together. It will be a great experience!

Love,

Charos$zp$, 48),
($zp$m56-volunteer-guides-for-the-film-festival$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Fotima,

The Tashkent Film Festival is looking for volunteers this October, and I immediately thought of you. Not only would we get to meet people from the film industry, but we'd also get free tickets to two screenings. Shall we apply together? The deadline's next week.

Charos$zp$, 48),
($zp$m56-volunteer-guides-for-the-film-festival$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Festival Volunteer Team,

I am writing because I would like to volunteer at the Tashkent International Film Festival.

I have loved films since I was a child, and I go to the cinema almost every week. Volunteering at the festival would be a great chance to meet people from other countries and learn more about the film industry. I would also like to improve my communication skills.

I would prefer to help foreign guests. I speak Uzbek, Russian and English, and I am learning Korean. I am friendly and patient, and I know the city very well, so I can explain how to get to cinemas, hotels and restaurants.

I am free during the whole festival. I hope to hear from you soon.

Best regards,

Charos Normurodova$zp$, 128),
($zp$m56-volunteer-guides-for-the-film-festival$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Festival Volunteer Team,

I would like to apply to volunteer at this year's Tashkent International Film Festival.

Cinema has been my passion for as long as I can remember, and the festival is the event I look forward to most each year. Volunteering would allow me to see how such a large event is organised from the inside, while giving something back to the city's cultural life.

I would be best suited to assisting foreign guests. I am fluent in Uzbek, Russian and English, and I have a basic knowledge of Korean. Having grown up in Tashkent, I know the city well and could confidently help visitors find their way around, recommend places to eat or deal with small problems.

I am available for the entire festival and look forward to hearing from you.

Kind regards,

Charos Normurodova$zp$, 139),
($zp$m57-new-rules-at-the-study-centre$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Nozima,

FocusHub will have a silent zone and a group zone from next month. I think it's great, because some people talk too loudly now. But the price will be 180,000 so'm. At least we get free coffee and printing! Are you going to stay?

Bye,

Laylo$zp$, 48),
($zp$m57-new-rules-at-the-study-centre$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Nozima,

FocusHub is splitting into a silent zone and a group zone next month, which is long overdue, given how noisy it gets. The price is going up to 180,000, though free coffee and printing should soften the blow. I think I'll stay on. Will you?

Laylo$zp$, 48),
($zp$m57-new-rules-at-the-study-centre$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear FocusHub Team,

Thank you for your email about the changes. I have been a member for six months, and I study at the centre almost every day.

I think the two zones are an excellent idea. At the moment, some people talk on the phone or work in groups, and it is very difficult to concentrate. A silent zone will help a lot. Free coffee and printing are also useful, so I think the new price is fair.

I have some other ideas. It would be good to have lockers, so we can leave our books at the centre. More power sockets near the desks are also needed. Finally, the centre could open earlier, at 7 a.m., for students who like to study in the morning.

Best regards,

Laylo Abdullaeva$zp$, 131),
($zp$m57-new-rules-at-the-study-centre$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear FocusHub Team,

Thank you for informing members about the upcoming changes. Having studied at the centre almost daily for six months, I am pleased to see these improvements.

Separating the space into silent and group zones is an excellent decision. Noise from phone calls and group discussions has been the main drawback of the centre, so a dedicated quiet area will make a real difference to members preparing for exams. Given the addition of free coffee and printing, the price increase seems reasonable.

There are a few further improvements I would suggest. Lockers would allow members to leave books and laptops safely overnight. Additional power sockets at each desk would also be useful, as there are rarely enough at busy times. Finally, opening an hour earlier would suit those of us who study best in the early morning.

Kind regards,

Laylo Abdullaeva$zp$, 143),
($zp$m58-a-bake-sale-for-the-school-library$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sabrina,

Our school is having a bake sale on 25 April to buy new library books! I want to bake my grandmother's honey cake. Can you help me? You can make the posters, because you draw so well. I think it will be really fun!

Love,

Aziza$zp$, 48),
($zp$m58-a-bake-sale-for-the-school-library$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sabrina,

The library's holding a bake sale on 25 April to raise money for new books. I'm planning to make my grandmother's famous honey cake, and I was hoping you'd design the posters, since you're so artistic. It's a great cause, so what do you say?

Aziza$zp$, 48),
($zp$m58-a-bake-sale-for-the-school-library$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mrs Yakubova,

Thank you for your email. I think the bake sale is a wonderful idea, and I would like to help.

I would like to bake a honey cake. It is my grandmother's recipe, and everyone in my family loves it. I can also help sell the cakes after lessons.

To raise more money, we could sell tea and coffee with the cakes. We could also have a small book sale, where students bring old books they don't need. Parents could also be invited, because they usually buy more than students.

I think the library should buy more modern novels for teenagers and some books in English, because many students are learning English now. Some comics would also be popular.

Best wishes,

Aziza Mirzayeva$zp$, 126),
($zp$m58-a-bake-sale-for-the-school-library$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mrs Yakubova,

I was delighted to hear about the bake sale and would love to be involved.

I would be happy to bake a honey cake using my grandmother's recipe, which never fails to sell out at family gatherings. I could also help run the stall during the lunch break.

To boost the amount raised, we might sell hot drinks alongside the cakes, since people tend to spend more when they can buy a full snack. A second-hand book stall, with books donated by students, would also fit the theme well. Inviting parents would almost certainly increase sales.

As for new books, I would recommend contemporary novels written for teenagers, as the current collection feels rather dated. A section of graded readers in English would also be valuable, given how many students are now preparing for language exams.

Kind regards,

Aziza Mirzayeva$zp$, 143),
($zp$m59-fewer-parking-spaces-at-work$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Botir,

Did you read the email? Half the car park will close in March. I live near you, so why don't we share my car? We can take turns driving each week. It will save money and parking spaces. What do you think?

See you on Monday,

Farhod$zp$, 49),
($zp$m59-fewer-parking-spaces-at-work$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Botir,

You've probably seen that half the car park is closing from March. Since we live in the same area, why don't we share a car? We could alternate weeks, which would save us both money on petrol. Let me know what you think, and we can sort out the details.

Farhod$zp$, 53),
($zp$m59-fewer-parking-spaces-at-work$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Mr Ahmedov,

Thank you for your email about the car park. I understand that the new building is important for the company, but this change will be difficult for me.

I live about 15 kilometres from the office, and there is no direct bus or metro from my area. The journey by public transport takes more than an hour, but by car it takes only 25 minutes.

I have some ideas that could help staff. First, the company could organise a staff bus from different parts of the city. Second, parking spaces could be given first to people who live far away or share cars. Finally, it would be good to have a safe place for bicycles and a shower for people who cycle to work.

Yours sincerely,

Farhod Islomov$zp$, 131),
($zp$m59-fewer-parking-spaces-at-work$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Mr Ahmedov,

Thank you for explaining the reasons for the car park closure. While I appreciate the need for the new building, I would like to point out how the change will affect staff like myself.

I live 15 kilometres from the office in an area with no direct public transport link. A journey that takes 25 minutes by car would take well over an hour by bus, which would make an already long working day considerably longer.

To ease the situation, the company might consider running a staff shuttle bus from key points in the city. Remaining parking spaces could be allocated fairly, with priority given to those who share cars or live furthest away. Finally, secure bicycle storage and a shower room would encourage more people to cycle.

Yours sincerely,

Farhod Islomov$zp$, 135),
($zp$m60-the-radio-station-plans-a-new-morning-show$zp$, $zp$1.1$zp$, $zp$b$zp$, $zp$Hi Sardorbek,

Radio Navo is starting a new morning show next month! They asked listeners what they want to hear. I hope they play more Uzbek pop music and give traffic news, because the roads are always busy in the morning. What would you like to hear?

Bye,

Ulmas$zp$, 49),
($zp$m60-the-radio-station-plans-a-new-morning-show$zp$, $zp$1.1$zp$, $zp$c1$zp$, $zp$Hi Sardorbek,

Radio Navo is launching a new breakfast show next month and wants to hear from listeners. I'm hoping for decent music and regular traffic updates, since I spend half my morning stuck in jams. A few interviews with interesting local people would be nice too. What would you suggest?

Ulmas$zp$, 52),
($zp$m60-the-radio-station-plans-a-new-morning-show$zp$, $zp$1.2$zp$, $zp$b$zp$, $zp$Dear Radio Navo Team,

Thank you for asking listeners about the new morning show. I listen to your station every day.

I usually listen to the radio from 7:30 to 8:30 in the morning, while I am driving to work. The traffic in the city is very bad, so I spend a long time in my car.

On the new show, I would like to hear more traffic information, because it would help me choose the best road. I would also like a mix of Uzbek and international music, so the show is not boring. It would be interesting to have short interviews with successful young people from our city. Finally, a short weather forecast every half an hour would be very useful.

Best wishes,

Ulmas Rakhmonov$zp$, 127),
($zp$m60-the-radio-station-plans-a-new-morning-show$zp$, $zp$1.2$zp$, $zp$c1$zp$, $zp$Dear Radio Navo Team,

Thank you for inviting listeners to share their views on the new morning show. As a regular listener, I am glad to contribute.

I tend to tune in between 7:30 and 8:30, while driving to work through some of the city's busiest roads. As a result, the radio is very much part of my daily routine.

Given that so many listeners are likely to be commuting at that time, I would suggest frequent, up-to-date traffic reports, ideally every fifteen minutes. A balanced mix of Uzbek and international music would keep the show lively, while short interviews with local entrepreneurs, artists or athletes could give it a distinctive character. Brief news and weather updates on the hour would also help people plan their day.

I look forward to the launch.

Kind regards,

Ulmas Rakhmonov$zp$, 137),
($zp$q01-big-city-or-small-town$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, big cities are better for young people, although small towns also have some advantages.

Firstly, big cities offer more opportunities for education and work. The best universities and companies are usually in the capital, so young people who stay in small towns often have fewer choices. For example, my cousin moved from a village in Namangan to Tashkent, and now she studies at a good university and works part-time in an IT company. This would be impossible in her village.

Secondly, life in a big city is more interesting. There are cinemas, museums, sports clubs and concerts, so young people can try new hobbies and meet people with similar interests.

On the other hand, small towns are quieter and cheaper. Rent and food cost less, the air is cleaner, and people usually know and help each other. In a big city, life can be stressful and lonely.

To sum up, I believe young people should live in a big city while they are studying and starting their careers. Later, when they have a family, they may prefer the calm life of a small town.$zp$, 187),
($zp$q01-big-city-or-small-town$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Whether a big city or a small town is the better place for a young person depends largely on what stage of life they are at, but in most cases I would argue that the city wins.

The most obvious advantage of city life is access to opportunity. Universities, internships and well-paid jobs tend to be concentrated in large cities, and the contacts people make there can shape an entire career. A graduate who stays in a small town may find that the choice of jobs is limited to a handful of local employers.

Cities also expose young people to a far wider range of ideas and people. Living alongside others from different backgrounds teaches flexibility and independence in a way that a familiar hometown rarely can.

That said, it would be unfair to dismiss small towns. The cost of living is considerably lower, the pace of life is calmer, and strong community ties can provide support that is often missing in a crowded city.

On balance, I believe young people benefit most from spending their twenties in a city. They can always return to a quieter life later, but missed opportunities are much harder to recover.$zp$, 197),
($zp$q02-studying-alone-or-in-a-group$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think both ways of studying are useful, but for me studying alone is more effective, especially before exams.

The main reason is that I can concentrate better when I am alone. When I study with friends, we often start talking about other things, like films or social media, and we waste a lot of time. When I am alone in a quiet room, I can focus on my work and finish it faster.

Another reason is that everyone learns at a different speed. Some students understand a topic quickly, while others need more time. When I study alone, I can choose my own speed and repeat difficult parts as many times as I need.

However, group study also has some advantages. If I do not understand something, a friend can explain it to me in simple words. Also, studying in a group is more fun and can motivate lazy students. For example, before our maths exam, my friends helped me understand a difficult topic in just one hour.

In conclusion, I prefer studying alone most of the time, but I think it is a good idea to meet a study group once a week to check difficult topics.$zp$, 199),
($zp$q02-studying-alone-or-in-a-group$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$There is no single right answer to this question, as the most effective way to study depends on both the learner and the task. Personally, though, I find that a combination of the two works best, with individual study forming the foundation.

Studying alone has one clear advantage: control. Without distractions, I can work at my own pace, spend longer on the areas I find difficult and skip what I already know. This kind of focused work is essential for tasks such as memorising vocabulary or writing essays, which ultimately have to be done individually.

However, studying in isolation has its limits. It is surprisingly easy to misunderstand a concept and not realise it until the exam. A group can catch these mistakes early. Moreover, explaining a topic to someone else is one of the best ways to check whether you have truly understood it yourself. When I prepared for my economics exam, explaining key theories to friends helped me remember them far better than reading my notes ever did.

For this reason, I would recommend that students do most of their work alone, but meet regularly in small groups to test each other and fill any gaps.$zp$, 198),
($zp$q03-learning-languages-online-or-in-a-classroom$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Online or in class: what works best?

Today, many people learn languages with apps and online courses. But are they as good as a real classroom? I think online learning is useful, but it cannot completely replace a teacher.

There are many good things about online learning. It is cheap or even free, and you can study at any time and in any place. For example, I use an app to learn new English words on the bus every morning. Also, there are many videos and podcasts with real native speakers, which help students improve their listening.

However, classroom learning has some big advantages. First, a teacher can correct your mistakes immediately, especially in speaking and writing. Apps often cannot do this well. Second, in a classroom you speak with other students, so you practise real conversation. Finally, many people find it hard to stay motivated when they study alone online, and they stop after a few weeks.

In my opinion, the best way is to combine both. Students should go to classes to practise speaking with a teacher and use online tools at home to learn vocabulary and listen to English every day.$zp$, 194),
($zp$q03-learning-languages-online-or-in-a-classroom$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Can an app replace a teacher?

The rise of language apps and online courses has made learning more accessible than ever. Yet despite their convenience, I am not convinced that they can fully match the experience of a good classroom.

There is no doubt that online learning has transformed the way people study. Learners can practise whenever they have a spare ten minutes, and they have access to an almost unlimited supply of authentic material, from podcasts to films. For building vocabulary and improving listening, these tools are hard to beat.

Where they fall short is in developing the productive skills of speaking and writing. A language is ultimately a means of communication, and genuine communication requires another person. An experienced teacher can notice repeated errors, adjust explanations to suit a particular learner and push students beyond their comfort zone. Few apps can do this convincingly. In addition, the social pressure of a class keeps many learners going when their motivation drops.

The most sensible approach, in my view, is to treat online resources as a supplement rather than a replacement. Those who combine regular classes with independent online practice are likely to make the fastest progress.$zp$, 197),
($zp$q04-learning-new-words$zp$, $zp$2$zp$, $zp$b$zp$, $zp$How should we learn new words?

Many students ask me this question. In my experience, learning words in context is much better than memorising long lists.

When I started learning English, I wrote fifty words in my notebook every day and tried to remember them. After one week, I could remember only a few, and I did not know how to use them in a sentence. For example, I knew the word "sensitive", but I used it wrongly, because I did not understand its real meaning.

Later, I started reading short stories and watching series with English subtitles. When I saw a new word in a story, I could understand its meaning from the situation. Also, I saw which words usually go together, like "make a decision" or "heavy rain". Because the words were connected to an interesting story, I remembered them much longer.

However, word lists are not completely useless. They can help before an exam, when you need to learn many words quickly.

So my advice is simple: read and listen as much as you can, write down useful phrases, not single words, and use them in your own sentences.$zp$, 192),
($zp$q04-learning-new-words$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Lists or context: which really works?

As someone who has tried both methods, I can say with confidence that learning vocabulary in context is far more effective in the long run, although lists still have a limited role to play.

The main problem with memorising lists is that it treats words as isolated items. A learner may remember that "commit" means "to do something wrong", but without seeing it used, they are unlikely to know that we commit a crime but make a mistake. Knowing a word involves much more than its translation: it includes its collocations, its register and the situations in which it sounds natural.

Reading and listening, on the other hand, provide all of this information at once. When a word appears in a story or a podcast, it is linked to a meaning, a context and often an emotion, which makes it far easier to recall. Meeting the same word several times in different texts gradually builds a deeper understanding.

That said, lists can be useful for quick revision, particularly before exams. My recommendation would be to collect words from what you read, record them as whole phrases and review them regularly.$zp$, 196),
($zp$q05-paper-books-or-e-books$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Personally, I prefer paper books, but I understand why many people choose e-books.

E-books have some clear advantages. They are usually cheaper, and you can buy them in a few seconds. You can also carry hundreds of books on one small device. For example, when I travelled to Turkey last summer, my brother took twenty books on his e-reader, but I could only take two paper books in my bag.

However, I still love paper books. I like the feeling of holding a real book and turning the pages. When I read on a screen, my eyes get tired quickly, and I often check messages or social media instead of reading. With a paper book, I can relax and concentrate better. Also, I like to keep my favourite books on a shelf at home and give them to friends.

I do not think paper books will disappear soon. Many people, especially book lovers, still buy them, and they are popular as gifts. Bookshops in my city are still busy at the weekend.

In conclusion, e-books are practical, but paper books will always have a special place for real readers.$zp$, 189),
($zp$q05-paper-books-or-e-books$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Although I read both, I have to admit that paper books remain my first choice, and I am convinced they are not going to disappear any time soon.

There is no denying the practical appeal of e-books. They are cheaper, take up no space and can be downloaded instantly, which makes them ideal for travelling or for students who need several textbooks at once. Being able to change the font size is also a real advantage for older readers.

Nevertheless, reading a paper book is a fundamentally different experience. Without notifications or the temptation to open another app, it is much easier to become absorbed in a story. Many readers also say they remember more of what they read on paper, perhaps because they can physically sense where they are in the book. Beyond that, a printed book is an object that can be shared, signed or kept for years.

The predictions that paper books would die out have been made for more than a decade, yet bookshops are still full and printed books remain a popular gift. It seems far more likely that the two formats will continue to exist side by side, each serving a different purpose.$zp$, 199),
($zp$q06-is-homework-necessary$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think schools should give homework, but not too much of it.

Firstly, homework helps students remember what they learned at school. If we study a new topic in class and never practise it again, we forget it very quickly. For example, in maths, we need to solve many problems at home to really understand a new rule.

Secondly, homework teaches students to be responsible. They need to plan their time and finish their work without a teacher. This is a very important skill for university and for work in the future.

However, too much homework can be harmful. Some students in my school study for seven hours at school and then do homework for three or four hours. They have no time for sport, hobbies or their families, and they often feel tired and stressed. This is not healthy for children.

In my opinion, teachers should give short and useful homework, for example thirty minutes or one hour a day. Young children in primary school probably need very little homework, while older students preparing for exams can do more.

So homework is necessary, but the amount should be reasonable.$zp$, 190),
($zp$q06-is-homework-necessary$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$In my view, homework does have a place in education, but only when it is purposeful and kept within sensible limits.

The strongest argument in favour of homework is that real learning often happens through independent practice. Classroom time is limited, and a teacher cannot ensure that every student has fully grasped a new concept within forty-five minutes. Completing exercises at home allows students to consolidate what they have learned and discover what they still do not understand. It also develops self-discipline and time management, which are essential for university and working life.

However, the value of homework clearly decreases when there is too much of it. Many students today spend long days at school followed by hours of assignments, leaving little time for rest, physical activity or family. Exhausted students do not learn effectively, and excessive workloads can turn learning into a source of anxiety rather than curiosity.

The solution, therefore, is not to abolish homework but to rethink it. Tasks should be short, clearly connected to classwork and adapted to the age of the students. Ten minutes of meaningful practice is worth far more than two hours of copying out answers.$zp$, 193),
($zp$q07-school-uniforms$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Uniforms: yes or no?

Students in most schools in Uzbekistan wear uniforms, and many people discuss whether this is a good idea. In my opinion, school uniforms have more advantages than disadvantages.

The first advantage is equality. When everyone wears the same clothes, nobody can see who is rich and who is poor. In schools without uniforms, some students wear expensive brands, and others may feel embarrassed or be laughed at. Uniforms help to stop this problem.

Another advantage is that uniforms save time and money. Parents do not need to buy many fashionable clothes, and students do not waste time every morning thinking about what to wear. Also, uniforms make students look smart and help them feel part of their school.

However, some students say uniforms are boring and uncomfortable. They want to show their personality through their clothes. I partly agree with this, so I think schools should choose comfortable uniforms and allow students to wear their own clothes on special days, for example on Fridays.

To sum up, I believe school uniforms are useful, but schools should listen to students and make uniforms more comfortable and modern.$zp$, 190),
($zp$q07-school-uniforms$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Dressed for success?

Few school rules provoke as much debate as the requirement to wear a uniform. While I understand the arguments against it, I believe that uniforms are, on the whole, beneficial.

Perhaps the most persuasive argument in their favour is that they reduce visible differences in wealth. Teenagers can be extremely conscious of brands and fashion, and students from less well-off families may face teasing or exclusion simply because of their clothes. A uniform removes this pressure, allowing students to be judged by their behaviour rather than their appearance. It also spares parents the cost of keeping up with constantly changing trends.

Critics argue that uniforms restrict self-expression at an age when young people are forming their identity. This is a fair point, but I would suggest that personality is expressed far more meaningfully through ideas, talents and friendships than through clothing. Moreover, students remain free to dress as they wish outside school.

That said, schools could do more to make uniforms acceptable to students. Involving them in choosing comfortable, practical designs and allowing occasional non-uniform days would go a long way towards reducing resistance while keeping the benefits.$zp$, 191),
($zp$q08-films-with-subtitles-or-dubbed-films$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Original or dubbed?

For many years, I watched all foreign films in Uzbek or Russian. Now I prefer to watch them in the original language with subtitles, and here is why.

First, when you watch a film in the original language, you hear the real voices of the actors. Their voices show their feelings, and this is an important part of their acting. In dubbed films, the voices often sound strange, and sometimes they do not match the actor's face.

Second, watching films with subtitles is a great way to learn a foreign language. I have learned many English expressions from American and British films. At first I used subtitles in my language, but now I use English subtitles, and my listening has improved a lot.

However, dubbed films are better for some people. For example, young children and older people cannot read subtitles quickly. Also, after a long day at work, some people just want to relax and do not want to read.

In conclusion, I think dubbed films are fine for relaxing, but if you want to enjoy the real film and improve your language, choose the original version.$zp$, 191),
($zp$q08-films-with-subtitles-or-dubbed-films$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why I gave up on dubbing

I grew up watching almost every foreign film dubbed, so switching to subtitles was not easy at first. Now, however, I would rarely choose to watch a film any other way.

The main reason is authenticity. An actor's voice is an essential part of the performance, from the tone and rhythm to the small hesitations that reveal how a character feels. However skilful the voice actors may be, dubbing inevitably replaces this with something different. Jokes and cultural references also tend to get lost or awkwardly changed in translation.

There is a practical benefit too. Watching in the original language is one of the most enjoyable ways to improve your listening skills. My own English improved dramatically once I started watching series with English subtitles, as I picked up natural expressions that no textbook had ever taught me.

Of course, dubbing has its place. For young children, people with poor eyesight or anyone who simply wants to relax without reading, it makes films far more accessible. Even so, I would encourage anyone who has never tried subtitles to give them a chance. You may be surprised how quickly you stop noticing them.$zp$, 198),
($zp$q09-smartphones-and-young-people$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, smartphones can be very useful for young people, but only if they use them in the right way.

On the one hand, smartphones help teenagers in many ways. They can find information for their homework in a few seconds, use apps to learn languages and watch educational videos. Smartphones also help them keep in touch with family and friends. For example, my younger sister uses her phone to call our parents when she finishes school, so they do not worry about her.

On the other hand, smartphones can cause serious problems. Many teenagers spend five or six hours a day on social media and games. Because of this, they sleep less, do less sport and have less time for homework. Some of them also feel sad when they compare their lives with the perfect photos of other people online.

I think the problem is not the phone, but how we use it. Parents should talk to their children about safe and healthy phone use, and teenagers should try to limit their screen time, for example by not using phones at dinner or before bed.

So smartphones are good tools, but they should not control our lives.$zp$, 199),
($zp$q09-smartphones-and-young-people$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Like most powerful tools, smartphones can do a great deal of good or a great deal of harm, depending on how they are used. In my view, the risks for young people are serious, but banning or demonising the devices is not the answer.

The benefits are undeniable. A smartphone gives a teenager instant access to information, language-learning apps and online courses that previous generations could only dream of. It also offers a sense of security, as parents and children can contact each other at any time.

However, these advantages are increasingly outweighed by the way many teenagers actually use their phones. Social media apps are deliberately designed to keep users scrolling, and the result is often shorter attention spans, poor sleep and constant comparison with others. Research in several countries has linked heavy social media use among teenagers to higher levels of anxiety.

Rather than taking phones away, I believe parents and schools should focus on teaching self-control. Simple rules, such as no phones at the dinner table or in the bedroom at night, can make a significant difference. Ultimately, young people need to learn to use their phones as tools rather than letting their phones use them.$zp$, 199),
($zp$q10-part-time-jobs-for-teenagers$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I believe part-time jobs can be good for teenagers, as long as they do not work too many hours.

The biggest advantage is that teenagers learn the value of money. When they earn money themselves, they understand how hard it is, and they spend it more carefully. For example, my friend worked in a cafe last summer. Before, she always asked her parents for money, but now she saves part of her salary every month.

A part-time job also teaches important skills, like working in a team, talking to customers and being on time. These skills are useful for any future career, and they look good on a CV.

However, school must come first. If teenagers work every evening, they will be tired and have no time to do homework or prepare for exams. Their marks may get worse, and this can affect their future more than any job.

In my opinion, the best solution is to work only at weekends or during the summer holidays. In this way, teenagers can get work experience and earn some money without hurting their studies.

To sum up, part-time jobs are useful, but they must be balanced with school.$zp$, 196),
($zp$q10-part-time-jobs-for-teenagers$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I would argue that a part-time job can be one of the most valuable experiences a teenager can have, provided it is managed sensibly.

Perhaps the greatest benefit is the sense of independence it brings. Earning their own money teaches young people how much effort lies behind every purchase, and many become noticeably more careful with their spending as a result. A job also develops skills that school rarely teaches directly, such as dealing with difficult customers, working under pressure and taking responsibility for mistakes. Employers often value this kind of experience as highly as exam results.

Nevertheless, the concerns about schoolwork should not be dismissed. A teenager who works several evenings a week may struggle to keep up with their studies, and the short-term reward of a salary can easily distract from long-term goals such as getting into a good university. There is also a risk that young workers may be exploited with long hours or low pay.

For these reasons, I believe the key lies in balance. Limiting work to weekends or school holidays allows teenagers to gain experience and confidence without sacrificing the education that will shape their future.$zp$, 192),
($zp$q11-eating-out-or-cooking-at-home$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think eating out sometimes is fine, but cooking at home is better for our health and our money.

It is true that ordering food is very convenient. Many young people study or work all day, and when they come home they are too tired to cook. With delivery apps, they can get a hot meal in thirty minutes. Eating in cafes is also a nice way to meet friends.

However, there are serious problems with eating out too often. Firstly, cafe and fast food is usually full of oil, salt and sugar. If you eat it every day, you can gain weight and have health problems. Secondly, it is expensive. For example, my friend spends almost half of his salary on food delivery, and he cannot save any money.

When you cook at home, you know exactly what is in your food, and it costs much less. Cooking can also be relaxing, and it is a nice activity to do with your family.

In conclusion, I believe young people should learn to cook simple meals and eat out only at weekends or on special occasions.$zp$, 186),
($zp$q11-eating-out-or-cooking-at-home$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Food delivery and cafes have undoubtedly made life easier for busy young people. Even so, I am convinced that relying on them too heavily comes at a significant cost to both health and finances.

The appeal is easy to understand. After a long day at university or work, the idea of cooking from scratch can feel exhausting, whereas a meal can be ordered in seconds. Eating out also plays an important social role, giving friends a relaxed place to meet.

The problem arises when convenience becomes a daily habit. Restaurant and takeaway meals typically contain far more fat, salt and sugar than home-cooked food, and portions tend to be larger. Over time, this can contribute to weight gain and related health problems. The financial impact is equally serious: a few delivery orders a week can quietly consume a large share of a young person's income.

Cooking at home, by contrast, gives people full control over what they eat and costs a fraction of the price. Nor need it take long: many healthy meals are ready in under half an hour. Learning a few simple recipes is, in my view, one of the most useful skills a young adult can develop.$zp$, 200),
($zp$q12-travelling-alone-or-with-friends$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Alone or together?

I have travelled both alone and with friends, and I think both ways have advantages. However, for me, travelling with friends is better.

The main reason is that it is more fun. When something interesting or funny happens, you can share it with someone. Last year I went to Samarkand with three friends. We laughed a lot, tried new food together and still talk about that trip today. Also, travelling in a group is often cheaper, because you can share taxis and hotel rooms.

Another reason is safety. If you get lost, lose your wallet or feel ill, your friends can help you. This is very important, especially in a foreign country where you do not speak the language.

Of course, travelling alone also has advantages. You are completely free, so you can visit the places you want and change your plans at any time. You also meet more local people, because you talk to them more.

In conclusion, I think solo travel is a good experience for confident and independent people, but most people, like me, will enjoy their trips more with friends.$zp$, 187),
($zp$q12-travelling-alone-or-with-friends$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$The case for travelling solo

For years I only ever travelled with friends, assuming that travelling alone would be lonely and even a little risky. My first solo trip, to Georgia last spring, completely changed my mind.

The greatest advantage of travelling alone is freedom. There is no need to compromise over where to eat, how long to spend in a museum or whether to change plans at the last minute. You can follow your own curiosity entirely, which often leads to the most memorable experiences.

Surprisingly, solo travel can also be far more social. Without a group to rely on, you naturally start conversations with locals and other travellers. During my week in Tbilisi, I was invited to a family dinner simply because I had asked for directions.

That is not to say travelling alone suits everyone. It requires confidence, careful planning and constant awareness of your own safety, and costs such as accommodation cannot be shared. Travelling with friends also creates shared memories that are hard to replace.

Even so, I would encourage everyone to try at least one solo trip. It teaches independence and self-reliance in a way that no group holiday can.$zp$, 196),
($zp$q13-should-young-people-do-community-service$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Helping the community: a duty or a choice?

In my opinion, it is a good idea for young people to help their community, but it should not be compulsory.

Community work has many benefits. Firstly, young people learn to care about other people. When they visit elderly people or help children with homework, they understand that many people need support. Secondly, they learn useful skills, such as teamwork and communication. For example, my friend volunteered at an animal shelter for six months, and now she wants to study to become a vet.

Also, community work helps the whole city. If students clean parks or plant trees, our streets become cleaner and greener.

However, I do not think it should be compulsory. Many young people are already very busy with school, exams and sometimes part-time jobs. If they are forced to do unpaid work, they may do it badly and without interest.

I believe schools and local governments should encourage young people to volunteer, for example by giving certificates or extra points for university. In this way, more students will help their community because they want to, not because they have to.$zp$, 191),
($zp$q13-should-young-people-do-community-service$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Should volunteering be compulsory?

The idea that young people should give a few hours each week to their community is an attractive one. While I strongly support the principle, I have doubts about making it a legal requirement.

There is little question that community work can be transformative. Spending time with elderly residents, tutoring younger children or restoring local parks exposes young people to lives very different from their own and develops empathy in a way that classroom lessons rarely can. It also builds practical skills, from teamwork to problem-solving, that employers value highly.

However, forcing people to volunteer risks undermining the very spirit that makes volunteering worthwhile. Unwilling participants are unlikely to bring enthusiasm to their work, and the people they are supposed to help may end up feeling like a box to be ticked. Many teenagers are also already under considerable pressure from exams and family responsibilities.

A more effective approach would be to make volunteering easy and rewarding rather than obligatory. Schools could build partnerships with local charities, and universities could recognise community work in their admissions process. Young people who choose to help will almost certainly make a greater difference than those who are told to.$zp$, 200),
($zp$q14-is-space-exploration-worth-the-cost$zp$, $zp$2$zp$, $zp$b$zp$, $zp$This is a difficult question, but I believe space exploration is worth the money, although governments should not forget problems on Earth.

Firstly, space research has given us many useful things in our daily lives. For example, satellites help us with weather forecasts, GPS navigation and the internet. Without space technology, it would be much harder to warn people about storms or find our way in a new city.

Secondly, space exploration helps scientists understand our own planet. Satellites show us how the climate is changing, how forests are disappearing and how much ice is melting. This information is important for solving environmental problems.

On the other hand, I understand why some people are against it. Millions of people do not have enough food, clean water or medicine. When they hear that a rocket costs billions of dollars, they feel it is unfair.

However, space programmes use only a small part of government money. Countries spend much more on other things, such as the army.

In conclusion, I think governments should continue to explore space, but they must also spend enough money on health, education and helping poor people.$zp$, 189),
($zp$q14-is-space-exploration-worth-the-cost$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I can understand why spending billions on rockets seems hard to justify when so many people still lack basic necessities. Nevertheless, I would argue that space exploration is a worthwhile investment rather than a luxury.

To begin with, the benefits of space research reach far beyond space itself. Technologies we now take for granted, from satellite navigation to accurate weather forecasting, are direct results of space programmes. Satellites also play an essential role in tackling the very problems critics mention: they allow scientists to monitor rising sea levels, track deforestation and predict droughts that threaten food supplies.

It is also worth putting the costs into perspective. Space agencies typically receive only a small fraction of national budgets, far less than is spent on defence. Cutting their funding would not, in reality, solve global poverty.

That said, the concern behind the question is a fair one. Space exploration should not become a matter of national pride pursued at any cost, and wealthy countries have a responsibility to address inequality as well.

Ultimately, I believe humanity can and should do both. Exploring space and improving life on Earth are not competing goals but closely connected ones.$zp$, 194),
($zp$q15-does-handwriting-still-matter$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Is handwriting still important?

These days, I write almost everything on my phone or laptop. However, I still think handwriting is an important skill that children should learn at school.

Firstly, many scientists say that writing by hand helps us remember information better. When I prepare for exams, I always write short notes by hand, because typing them does not help me remember as well. Writing slowly makes the brain think more carefully about the words.

Secondly, handwriting is still necessary in many situations. In many exams, students must write by hand. We also need it to fill in forms, write birthday cards or leave a quick note for someone. If a person cannot write clearly, it can cause problems.

Of course, typing is also very important today. Most jobs need computer skills, and typing is much faster than writing. So schools should teach both.

In my opinion, children should learn to write neatly by hand in primary school, and then learn to type quickly in secondary school. In this way, they will have both skills for the modern world.

To sum up, handwriting is not old-fashioned. It is still useful for learning and everyday life.$zp$, 196),
($zp$q15-does-handwriting-still-matter$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why handwriting deserves a place in the classroom

In an age when most communication happens on screens, it is tempting to see handwriting as an outdated skill. I would argue, however, that it remains far more important than many people assume.

One of the strongest reasons is its effect on learning. Studies have suggested that students who take notes by hand tend to understand and remember material better than those who type. Because handwriting is slower, it forces the writer to process and summarise information rather than simply copying it word for word.

Handwriting also plays a role in early development. Forming letters helps young children develop fine motor control and recognise the shapes of letters, which supports their reading. In addition, many important exams are still taken on paper, so students who write slowly or illegibly may be at a genuine disadvantage.

This is not to say that typing should be neglected. Fast, accurate keyboard skills are essential in almost every modern workplace. The two skills simply serve different purposes.

Rather than choosing between them, schools should teach handwriting thoroughly in the early years and introduce typing later. Both will remain useful long after children leave school.$zp$, 198),
($zp$q16-a-four-day-working-week$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think a four-day working week is a very good idea, but it will not work for every job.

The biggest advantage is that people would have more free time. With three days off, they could rest, spend time with their families and do hobbies or sport. As a result, they would feel less tired and stressed, and they would probably work better and make fewer mistakes. For example, my uncle works six days a week, and he is always tired and rarely sees his children.

Another advantage is that companies could save money. If the office is closed one more day a week, they pay less for electricity and other costs.

However, there are some problems. Some jobs, like doctors, teachers and shop assistants, need people to work every day. Also, some workers may have to work longer hours on the other four days, which can be tiring.

In Uzbekistan, I think this idea could work for office jobs, especially in IT companies. But for many other jobs it would be difficult.

In conclusion, a four-day week is a good idea, but companies should test it carefully before they change everything.$zp$, 192),
($zp$q16-a-four-day-working-week$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$The four-day working week is one of the most interesting ideas to emerge in recent years, and I believe it has real potential, although it is unlikely to suit every sector.

Its main appeal lies in the link between rest and productivity. Employees who have a genuine three-day weekend tend to return to work more focused and motivated, and trials in countries such as the UK and Iceland reported that productivity stayed the same or even improved. Workers also benefit from more time for family, exercise and personal development, which could help reduce burnout.

Nevertheless, the model has clear limitations. Hospitals, schools and shops need staff every day, so reducing working days would require hiring additional people, which many employers cannot afford. In some cases, the same workload is simply squeezed into four longer days, which may cause more stress rather than less.

In Uzbekistan, I suspect the idea would work best in office-based industries such as IT, where results matter more than hours spent at a desk. It would be sensible for companies to begin with small pilot schemes and measure the results before making permanent changes.$zp$, 188),
($zp$q17-are-traditional-celebrations-losing-their-meanin$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Are our holidays only about shopping now?

I partly agree with this idea. In my opinion, holidays are becoming more commercial, but they have not lost their meaning.

It is true that shopping is now a big part of many celebrations. Before New Year, for example, shopping centres are full of people buying expensive gifts, clothes and decorations. Shops start advertising holidays weeks before, and some families spend much more money than they can afford.

However, for most people, the real meaning of holidays is still important. During Navruz, my family always gets together, cooks sumalak with our neighbours and visits older relatives. Nobody thinks about expensive gifts during this time. The most important thing is spending time together and remembering our traditions.

I also think gifts are not always bad. Giving something to people we love is a nice way to show our feelings. The problem starts only when people think that a more expensive gift means more love.

In conclusion, I believe we should enjoy holidays without spending too much money. Families should remember that traditions, food and time together are more important than shopping.$zp$, 187),
($zp$q17-are-traditional-celebrations-losing-their-meanin$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Have our celebrations been sold?

It is hard to walk through a shopping centre in late December without feeling that celebrations have become, above all, an opportunity to sell things. Yet I would argue that the picture is more complicated than it first appears.

There is no denying that commercial pressure has grown. Advertising campaigns begin weeks in advance, social media encourages people to show off expensive gifts, and some families feel obliged to spend money they do not really have. In this sense, the focus has undoubtedly shifted.

However, the deeper meaning of many celebrations has survived remarkably well. Navruz is a good example. Despite the shopping that accompanies it, families across the country still gather to cook sumalak through the night, visit elderly relatives and welcome neighbours into their homes. These traditions cost very little, yet they remain at the heart of the holiday.

Perhaps the real question, then, is not whether celebrations have become commercial, but whether people allow commerce to replace tradition. As long as families continue to value time together over material gifts, I believe our celebrations will keep their meaning. It is up to each of us to decide what matters most.$zp$, 198),
($zp$q18-studying-in-the-morning-or-at-night$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Early bird or night owl?

Many students ask me when the best time to study is. From my own experience, I think the morning is the best time for most people.

First of all, in the morning our brain is fresh after a good night's sleep. It is easier to understand new topics and remember information. When I prepared for my university entrance exam, I always studied difficult subjects like maths between 6 and 9 a.m., and I learned much faster than in the evening.

Secondly, there are fewer distractions in the morning. My friends are still sleeping, so nobody sends me messages, and I do not want to check social media.

However, I understand that some people work better at night. Night is quiet too, and some students feel more creative. But studying late can be dangerous for your health if you do not sleep enough. Many students study until 3 a.m. and then feel tired the whole next day.

My advice is to try both and see what works for you. But whatever time you choose, make sure you sleep at least seven or eight hours.$zp$, 188),
($zp$q18-studying-in-the-morning-or-at-night$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is there really a "best" time to study?

Students often argue passionately about whether mornings or late nights are more productive. Having experimented with both, I have come to believe that the morning has a clear advantage, although individual differences should not be ignored.

The case for morning study is largely biological. After a full night's sleep, concentration and memory tend to be at their peak, which makes early hours ideal for demanding tasks such as solving problems or learning new material. Mornings also tend to be free of distractions, as friends are unlikely to be messaging and the day's responsibilities have not yet begun.

That said, it would be wrong to claim that everyone works best early. Some people are genuinely more alert in the evening, and the calm of the night can be ideal for creative work such as writing. The real problem arises when late-night study cuts into sleep. A student who regularly works until three in the morning is likely to remember far less than one who rests properly.

My advice, therefore, is to find your natural rhythm but never sacrifice sleep for extra hours of study. A rested mind will almost always learn more efficiently.$zp$, 200),
($zp$q19-social-media-and-friendship$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, social media can help friendships, but it cannot replace meeting people face to face.

There are many good things about social media. It helps us keep in touch with friends who live far away. For example, my best friend moved to Korea to study last year, but we still talk every day on Telegram and share photos. Without social media, it would be much harder to stay close. It also helps people with the same hobbies to find each other.

However, social media can also make people lonely. Many people have hundreds of online "friends", but they do not have anyone to talk to when they have a problem. Also, some teenagers spend hours scrolling through other people's perfect photos, and they start to feel that their own lives are boring.

Another problem is that people meet in real life less often. Sometimes I see a group of friends in a cafe, and everyone is looking at their phone instead of talking.

So I believe social media is a useful tool, but we should use it to plan meetings with friends, not to replace them.$zp$, 188),
($zp$q19-social-media-and-friendship$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I would argue that social media itself neither creates nor destroys friendships. What matters is whether it supports real relationships or quietly replaces them.

At its best, social media is a remarkable tool for staying connected. It allows people to maintain close bonds across continents, as I know first-hand: my closest friend now studies abroad, yet we speak almost daily. For people with unusual interests or those who feel isolated in their local community, online groups can also offer a genuine sense of belonging.

The problem is that the sheer number of online connections can create an illusion of closeness. Having hundreds of followers is not the same as having someone who will listen when life becomes difficult. In fact, constantly viewing carefully edited images of other people's lives can leave users feeling inadequate and, ironically, more alone. It is also striking how often friends sit together while each stares at a screen.

In my view, the healthiest approach is to treat social media as a bridge to real-life contact rather than a substitute for it. Used to arrange meetings and share news, it can strengthen friendships; used as a replacement, it is likely to weaken them.$zp$, 197),
($zp$q20-is-a-university-degree-necessary-for-success$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Do you really need a degree?

Many parents in Uzbekistan believe that their children must go to university to have a good future. In my opinion, a degree is useful, but it is not the only way to be successful.

On the one hand, a university degree is still important for many careers. You cannot become a doctor, lawyer or engineer without one. University also teaches students to think, do research and work hard, and many companies prefer to hire graduates.

On the other hand, skills and experience are becoming more important. Today, many young people learn programming, design or marketing through online courses and get well-paid jobs without a degree. For example, my cousin did not go to university, but he took a six-month programming course and now works for an IT company in Tashkent.

Also, some university graduates cannot find jobs, because they have a diploma but no practical skills.

In conclusion, I think young people should choose their path carefully. If they want a profession like medicine, they need a degree. But for many other jobs, practical skills, hard work and experience can be just as valuable.$zp$, 190),
($zp$q20-is-a-university-degree-necessary-for-success$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is a degree still the ticket to success?

For generations, a university degree was seen as the surest route to a good career. Today, that assumption is increasingly being questioned, and, in my view, rightly.

There are, of course, professions where a degree remains essential. Nobody would want a doctor without proper medical training, and fields such as law and engineering rightly require formal qualifications. University also offers benefits beyond the diploma itself, including the chance to develop critical thinking and build a valuable network of contacts.

However, in a growing number of industries, employers care more about what candidates can do than about where they studied. In technology, design and digital marketing, a strong portfolio often carries more weight than a certificate. Many young people in Tashkent have built successful careers after completing short, intensive courses, while some graduates struggle to find work because their studies were largely theoretical.

Ultimately, I believe success depends less on a degree than on a willingness to keep learning. A university education can be an excellent foundation, but it is neither the only path nor a guarantee. Young people should choose the route that best fits their goals rather than following expectations.$zp$, 199),
($zp$q21-working-from-home-or-in-an-office$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, working from home has many advantages, but I think a mix of home and office work is the best choice.

The biggest advantage of working from home is that you save time. You do not need to spend one or two hours in traffic every day. You can use this time to sleep more, exercise or be with your family. Also, many people can concentrate better at home because there is less noise.

However, working from home also has problems. Some people feel lonely because they do not see their colleagues. It is also difficult to stop working, because your office is in your bedroom. My sister worked from home for one year, and she said she often worked until late at night.

In the office, it is easier to ask questions, share ideas and build good relationships with colleagues. This is especially important for young workers who are still learning.

So I believe the best solution is to work from home two or three days a week and go to the office on the other days. This way, workers get the advantages of both.$zp$, 188),
($zp$q21-working-from-home-or-in-an-office$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$The shift towards remote work has been one of the biggest changes to working life in recent years. Having experienced both, I believe a combination of the two offers the best balance.

Working from home has obvious attractions. Without a daily commute, employees gain hours each week, which they can spend on rest, exercise or family. Many also find they can focus far better without the constant interruptions of an open-plan office.

Yet remote work has hidden costs. The boundary between work and personal life can easily disappear, and many people end up answering emails late into the evening. Isolation is another serious issue. Casual conversations by the coffee machine may seem trivial, but they build trust and often lead to new ideas. Young employees in particular lose the chance to learn simply by watching experienced colleagues.

For these reasons, I think hybrid working is the most sensible model. Spending two or three days in the office allows teams to collaborate and stay connected, while home days provide time for focused work. Companies that offer this flexibility are also likely to find it easier to attract and keep talented staff.$zp$, 190),
($zp$q22-should-schools-teach-two-foreign-languages$zp$, $zp$2$zp$, $zp$b$zp$, $zp$One language or two?

In Uzbekistan, most students learn English at school, and many also study Russian. I think learning two foreign languages is very useful, but schools must teach them well.

Firstly, knowing more languages gives young people more opportunities. They can study abroad, work in international companies and travel more easily. For example, people who speak English and Korean can find good jobs in Korean companies, which are very popular in our country.

Secondly, learning a language helps you understand other cultures. When you learn a language, you also learn about the people, their traditions and their way of thinking. This makes you more open-minded.

However, there are some problems. Some students find one foreign language already difficult. If they study two, they may not learn either of them well. Also, schools need more good teachers, which costs money.

In my opinion, all students should learn English well first, because it is the international language. Then, from the age of about thirteen, they should be able to choose a second language they are interested in, such as Chinese, German or Korean.$zp$, 183),
($zp$q22-should-schools-teach-two-foreign-languages$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is one foreign language enough?

In an increasingly connected world, I would argue that schools should give students the opportunity to learn at least two foreign languages, although the second need not be compulsory.

The practical benefits are clear. A second foreign language can open doors to universities and employers that would otherwise remain closed. In Uzbekistan, for instance, growing ties with Korea, China and Turkey mean that graduates who speak these languages alongside English are increasingly in demand.

There are cognitive advantages too. Learning a second foreign language tends to be easier than learning the first, because students have already developed effective learning strategies. It also strengthens memory and problem-solving skills.

On the other hand, quantity should not come at the expense of quality. A student who speaks two languages poorly gains less than one who masters a single language. Many schools already struggle to find enough qualified teachers for English alone.

The most realistic approach, therefore, would be to ensure that every student reaches a high level in English, while offering a second language as an option from early secondary school. Students who choose a language they are genuinely interested in are far more likely to succeed.$zp$, 199),
($zp$q23-students-and-ai-tools$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think AI tools can be very helpful for students, but only if they use them in the right way.

There are many good ways to use AI. For example, when I do not understand a grammar rule, I ask an AI tool to explain it with simple examples. It is like having a private teacher who is available at any time. AI can also check our writing and show our mistakes, so we can learn from them.

However, I agree that some students use AI to cheat. They ask it to write the whole essay and then give it to the teacher as their own work. In this case, they do not learn anything. Also, AI sometimes gives wrong information, and students who copy it without checking can make serious mistakes.

In my opinion, schools should not ban AI completely, because it will be part of our future jobs. Instead, teachers should explain how to use it honestly. For example, students can use AI to get ideas or check grammar, but they must write their work themselves.

So AI is like a calculator: useful, but we still need to think for ourselves.$zp$, 193),
($zp$q23-students-and-ai-tools$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Whether AI is a learning tool or a shortcut to cheating depends entirely on how it is used, and I believe schools should focus on teaching responsible use rather than banning it.

Used well, AI can be remarkably helpful. A student struggling with a concept can ask for an explanation at their own level, request extra examples or receive instant feedback on a draft. For learners who cannot afford tutors, this support could make a real difference.

The danger, of course, is that it becomes all too easy to let the tool do the thinking. A student who submits an AI-generated essay may receive a good mark, but they will not have developed the skills the task was designed to build. AI tools also make factual mistakes with great confidence, so students who rely on them without checking may learn things that are simply wrong.

Since these tools are here to stay, I would argue that banning them is both unrealistic and short-sighted. A better approach would be for teachers to set clear rules, design tasks that require personal reflection, and ask students to explain how they used AI. Learning to use it critically is now an essential skill.$zp$, 199),
($zp$q24-cheap-fashion$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Do we really need so many clothes?

A few years ago, I bought new clothes almost every month, because they were cheap and fashionable. Now I think we should buy fewer clothes, and here is why.

Firstly, cheap fashion is bad for the environment. Factories use a lot of water and chemicals to make clothes. Also, cheap clothes break quickly, so people throw them away after a few months, and they end up in rubbish dumps.

Secondly, many people who make cheap clothes work in very bad conditions. They work long hours for very little money. When we buy a T-shirt for a very low price, someone else pays the real cost.

However, I understand that not everyone can buy expensive clothes. Students and families with little money need cheap clothes too.

My advice is simple. Before you buy something, ask yourself if you really need it. Try to buy fewer but better clothes, which last longer. You can also buy second-hand clothes or swap clothes with friends. Last month, my friends and I had a clothes swap party, and it was really fun!$zp$, 184),
($zp$q24-cheap-fashion$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$The real price of a cheap T-shirt

Like many people, I used to treat clothes shopping as a form of entertainment. Learning more about how cheap fashion is produced has completely changed my habits, and I now firmly believe that most of us should buy far less.

The environmental impact is hard to ignore. The fashion industry uses huge amounts of water and produces a significant share of global carbon emissions. Because cheap clothes are designed to be worn only a few times, millions of tonnes end up in landfill each year.

There is also a human cost. Low prices are often made possible by paying factory workers very little and expecting them to work long hours in unsafe conditions.

That said, it would be unfair to blame shoppers on tight budgets. For many families, inexpensive clothing is a necessity rather than a choice. The responsibility lies mainly with those of us who buy simply because something is new.

Small changes can make a real difference. Choosing quality over quantity, repairing clothes instead of replacing them and buying second-hand are all simple steps. The most sustainable item of clothing, after all, is the one already hanging in your wardrobe.$zp$, 199),
($zp$q25-cars-in-city-centres$zp$, $zp$2$zp$, $zp$b$zp$, $zp$A city centre without cars?

Traffic in Tashkent is getting worse every year. In my opinion, banning cars from the city centre is a good idea, but only if public transport is improved first.

There are several advantages. Firstly, the air would be much cleaner. Cars produce a lot of pollution, which is bad for our health, especially for children and old people. Secondly, the streets would be quieter and safer for people who walk or ride bicycles. Thirdly, the city centre could have more parks, trees and places to sit.

However, a ban could also cause problems. Many people need their cars to get to work, especially if they live far from the metro. Shops and restaurants may also lose customers if people cannot drive there easily. And older or disabled people may find it difficult to travel without a car.

So I think the city should not ban cars immediately. First, it should build more metro lines, buy more buses and make cycling safer. After that, it can close the centre to cars step by step, for example only at weekends at the beginning.$zp$, 186),
($zp$q25-cars-in-city-centres$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Should we give city centres back to people?

Anyone who has sat in rush-hour traffic in Tashkent will understand the appeal of a car-free city centre. While I strongly support the idea in principle, I believe it can only succeed if it is introduced gradually.

The benefits could be considerable. Reducing traffic would improve air quality, which is a growing concern in large cities. Streets designed for pedestrians and cyclists tend to be safer and more pleasant, and space currently taken up by roads and car parks could be turned into green areas. Several European cities that have restricted cars report that their centres have become more lively, not less.

However, a sudden ban would cause serious difficulties. Many residents rely on cars because public transport does not yet reach their neighbourhoods. Businesses in the centre might lose customers, and elderly or disabled people could find it harder to get around.

The solution, in my view, is to make alternatives attractive before taking cars away. Expanding the metro, increasing bus services and building safe cycle lanes should come first. A car-free zone could then be introduced step by step, starting with a few streets at weekends.$zp$, 196),
($zp$q26-celebrities-as-role-models$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, some celebrities are good role models, but many are not, so young people should choose carefully.

There are celebrities who can inspire young people. For example, many famous athletes worked very hard for years to become successful. When young people see their stories, they understand that hard work and discipline are important. Some singers and actors also use their fame to help charities or talk about important problems, like protecting the environment.

However, many celebrities and influencers show only a perfect life on social media. They post photos of expensive cars, clothes and holidays. Young people who follow them may think that money and fame are the most important things in life. Some teenagers also try to copy their dangerous behaviour or extreme diets.

Another problem is that young people often forget that these photos are not real life. Influencers edit their pictures and hide their problems.

I believe parents and teachers can be better role models, because young people know them in real life. But if teenagers follow celebrities, they should look at their hard work and good actions, not only their money and appearance.$zp$, 189),
($zp$q26-celebrities-as-role-models$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Celebrities can certainly be positive role models, but I would argue that young people need help learning to tell the difference between real achievement and carefully managed image.

Some public figures genuinely deserve admiration. Athletes who have reached the top of their sport after years of sacrifice show what discipline and resilience can achieve. Others use their influence for good, raising money for charities or speaking openly about issues such as mental health, which can encourage fans to do the same.

The problem is that social media tends to reward appearance over substance. Many influencers are famous not for any particular talent but for displaying a lifestyle of luxury that very few people could ever afford. Young followers may come to believe that wealth and popularity are the main measures of success. The heavily edited images they see can also damage their self-esteem.

For this reason, I think the most important role belongs to parents and teachers. Rather than criticising celebrities, they can encourage young people to ask why a person is famous and what they have actually achieved. A teenager who admires an athlete's determination is learning something valuable; one who envies an influencer's handbag probably is not.$zp$, 199),
($zp$q27-is-tourism-good-for-local-communities$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Tourists: welcome or not?

Every year, more and more tourists visit Uzbekistan, especially cities like Samarkand, Bukhara and Khiva. In my opinion, tourism is mostly good for local communities, but it must be controlled.

The biggest advantage is money and jobs. Tourists stay in hotels, eat in restaurants and buy souvenirs from local craftsmen. This helps many families earn money. For example, my aunt in Bukhara makes traditional embroidery, and now she sells most of it to foreign tourists.

Tourism also helps protect old buildings and traditions. Because tourists want to see them, the government spends money on repairing historical places.

However, too many tourists can cause problems. Prices in tourist areas often go up, so life becomes expensive for local people. Popular places can become crowded and dirty, and some old streets are now full of souvenir shops instead of homes.

In my opinion, the government should invest the money from tourism in local communities and protect historical places from damage. It should also encourage tourists to visit smaller towns, not only the famous cities.

So tourism is good, but only if local people also benefit from it.$zp$, 189),
($zp$q27-is-tourism-good-for-local-communities$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Who really benefits from tourism?

The rapid growth of tourism in Uzbekistan has transformed cities such as Samarkand and Bukhara. On balance, I believe this has been positive, although its success will depend on how carefully it is managed.

The economic benefits are undeniable. Tourism creates jobs not only in hotels and restaurants but also for guides, drivers and craftspeople, many of whom would otherwise struggle to make a living from traditional skills. It also provides a strong incentive to restore and protect historical monuments.

However, tourism brings real risks. In some popular destinations around the world, rising property prices have pushed local residents out of historic centres, leaving them filled with hotels and souvenir shops. Crowds can also damage fragile buildings and disrupt everyday life. When this happens, a place risks losing the very character that attracted visitors in the first place.

To avoid this, the income from tourism should be shared with local communities, for example through investment in schools and infrastructure. Encouraging visitors to explore less famous regions would also spread both the crowds and the benefits more evenly. Managed in this way, tourism can support local life rather than replace it.$zp$, 195),
($zp$q28-should-schools-teach-cooking$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Yes, I agree that schools should teach cooking. I think it is one of the most useful life skills.

Firstly, cooking helps young people eat more healthily. Many teenagers eat fast food every day because they do not know how to cook. If they learn to make simple meals at school, they can eat better food at home and when they live alone in the future.

Secondly, cooking saves money. When I started university, I lived in a dormitory, and at first I bought food in cafes every day. I spent all my money very quickly. Later, my roommate taught me to cook simple dishes, and I saved a lot of money.

Thirdly, cooking lessons can teach other subjects too. Students can practise maths when they measure ingredients and learn science when they see how food changes when it is cooked.

Some people say that parents should teach cooking at home, not schools. This is true for some families, but many parents work long hours and do not have time.

In conclusion, I believe cooking lessons should be part of every school programme, at least for one or two hours a week.$zp$, 192),
($zp$q28-should-schools-teach-cooking$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I would strongly support making cooking a compulsory subject, as few skills are as practical or as closely linked to long-term health.

The most compelling argument concerns diet. Young people who cannot cook are far more likely to depend on fast food and ready meals, which are typically high in salt, sugar and fat. Teaching students to prepare a handful of simple, balanced dishes could shape their eating habits for life.

Cooking is also a matter of independence and financial sense. Many students leave home for university without being able to make anything more than instant noodles, and quickly discover how expensive eating out can be. I certainly learned this the hard way during my first months in a dormitory.

Some argue that cooking should be taught at home. Ideally, perhaps, but many parents work long hours, and not every family has the time or confidence to pass these skills on. Schools can help ensure that every child, whatever their background, has the same basic knowledge.

Cooking lessons can even reinforce other subjects, from the maths involved in adjusting recipes to the chemistry of baking. For all these reasons, it deserves a regular place in the timetable.$zp$, 197),
($zp$q29-taking-a-gap-year$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Should you take a gap year?

Many students finish school and go to university immediately. In my opinion, a gap year can be a great experience, but only if you plan it well.

There are several advantages. Firstly, a gap year gives you time to think about your future. Many students choose a university subject because of their parents, and later they realise they do not like it. A year of work or volunteering can help you understand what you really want to do.

Secondly, you can get useful experience. You can work and save money for university, learn a new language or travel and meet new people. For example, my friend worked in a hotel for one year. She improved her English a lot and decided to study tourism.

However, a gap year also has risks. Some students waste the whole year playing games or sleeping, and then it is difficult for them to start studying again. Also, they finish university one year later than their friends.

So my advice is this: take a gap year only if you have a clear plan. If not, it is better to go straight to university.$zp$, 194),
($zp$q29-taking-a-gap-year$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is a gap year time well spent?

Taking a year off before university is common in many countries but still unusual in Uzbekistan. In my view, a well-planned gap year can be extremely valuable, but without a clear purpose it can become a wasted year.

The greatest benefit is perspective. Many school leavers choose their university course under pressure from family, only to realise later that it does not suit them. Spending a year working or volunteering gives young people a chance to discover their strengths and interests before making such an important decision.

A gap year can also build maturity. Holding down a job, living away from home or volunteering in an unfamiliar environment teaches responsibility and confidence that are difficult to develop in a classroom. Students who return to education after such an experience are often more motivated than those who arrived straight from school.

The risks, however, should not be underestimated. Without a structured plan, months can drift by with little to show for them, and returning to study after a long break can be difficult.

My advice is therefore simple: take a gap year only if you know exactly how you will use it.$zp$, 198),
($zp$q30-do-printed-newspapers-have-a-future$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think printed newspapers will become much less popular, but I do not think they will disappear completely.

It is true that most people, especially young people, read the news online. It is free, fast and always up to date. For example, I read the news on Telegram channels every morning on the bus. I have never bought a printed newspaper in my life, and most of my friends have not either.

However, some people still prefer printed newspapers. My grandfather buys a newspaper every day and reads it slowly with his tea. For many older people, it is part of their daily routine. Also, some people do not trust online news, because there is a lot of fake information on the internet.

In my opinion, it would be a problem if newspapers disappeared. Good newspapers have professional journalists who check their information carefully. On social media, anyone can write anything, and it is difficult to know what is true.

So even if printed newspapers become less common, we still need professional news organisations. They can move online, but they must continue to give people reliable information.$zp$, 187),
($zp$q30-do-printed-newspapers-have-a-future$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I suspect that printed newspapers will eventually become a niche product rather than disappearing entirely. What concerns me more is not the loss of paper but the possible decline of professional journalism.

The shift to digital news is easy to understand. Online news is instant, usually free and available wherever we are. Most people under thirty, myself included, rarely if ever buy a printed paper, relying instead on websites and social media.

Even so, print still has loyal readers. Many older people value the ritual of reading a newspaper over breakfast, and some readers find it easier to concentrate on a printed page than on a screen full of distractions and advertisements.

The real problem is financial. As print sales fall, many newspapers struggle to pay for the investigative journalism that holds powerful people to account. Meanwhile, social media is full of unverified claims that spread far faster than careful reporting.

For this reason, the format matters far less than the quality of the content. If serious news organisations can find a sustainable way to fund themselves online, the disappearance of print would be a small loss. If they cannot, society as a whole would be poorer for it.$zp$, 199),
($zp$q31-are-video-games-harmful-or-helpful$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, video games can be both helpful and harmful. It depends on what games people play and how long they play.

Some games are really useful. Strategy games help players think carefully and make quick decisions. Team games teach young people to communicate and work together. Also, many games are in English, so players can improve their language. For example, my younger brother learned a lot of English words from online games, and now he speaks better than his classmates.

However, playing too much is harmful. Some teenagers play for six or seven hours a day. They do not sleep enough, do not do sport and forget about their homework. Some games are also very violent, and they are not suitable for children.

I think the most important thing is balance. Parents should not ban games completely, because children will play secretly. Instead, they should choose good games for their children and set a time limit, for example one or two hours a day.

In conclusion, video games are not bad in themselves. They are like many other hobbies: good in small amounts, but dangerous if they control your life.$zp$, 192),
($zp$q31-are-video-games-harmful-or-helpful$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Video games are often blamed for everything from poor school results to aggressive behaviour, but I believe this view is too simplistic. Like most forms of entertainment, games can be beneficial or harmful depending on how they are used.

On the positive side, many games demand quick thinking, careful planning and the ability to learn from failure. Online team games require players to communicate and cooperate under pressure, while puzzle and strategy games can sharpen problem-solving skills. In my country, a large number of young people have also picked up a surprising amount of English simply through gaming.

The risks, however, are real. Games are deliberately designed to be hard to put down, and some teenagers end up sacrificing sleep, exercise and schoolwork. There are also legitimate concerns about violent content and about games that encourage players to spend real money.

Rather than banning games outright, which often just pushes the habit out of sight, parents would do better to take an interest in what their children play. Agreeing on reasonable time limits and choosing age-appropriate titles together can turn gaming into a healthy hobby rather than a source of conflict.$zp$, 191),
($zp$q32-money-or-job-satisfaction$zp$, $zp$2$zp$, $zp$b$zp$, $zp$For me, enjoying my job is more important than a high salary, but I understand that money is also necessary.

Firstly, we spend most of our lives at work. If we work eight hours a day in a job we hate, we will feel unhappy and stressed every day. No amount of money can make up for this. For example, my uncle worked in a bank with a very good salary, but he was always tired and angry. Last year he left and became a teacher. He earns less now, but he is much happier.

Secondly, when people enjoy their work, they usually do it better. They are more creative and motivated, and in the future they may become successful and earn more money too.

However, I cannot say that money is not important. People need to pay for food, rent and their children's education. If a job pays very little, it is difficult to live a normal life, even if you love your work.

In conclusion, I think the best job is one you enjoy that also pays enough to live comfortably. If I must choose, I will choose satisfaction.$zp$, 191),
($zp$q32-money-or-job-satisfaction$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Ideally, of course, we would all find work that is both rewarding and well paid. When forced to choose, however, I would put job satisfaction first, provided the salary covers the basics.

The main reason is simply how much of our lives we spend working. Doing a job you dislike for forty hours a week can gradually wear down your motivation, health and relationships, and a large salary rarely compensates for that. I have watched a relative leave a highly paid banking job for teaching, and despite earning considerably less, he is now visibly happier.

There is also a practical argument. People who genuinely enjoy their work tend to be more productive and more willing to develop new skills. Over time, this often leads to promotion and better pay, so following your interests can pay off financially as well.

That said, it would be naive to dismiss money altogether. For someone supporting a family or paying off debts, a higher salary may be a necessity rather than a choice, and financial stress can destroy any pleasure in work.

My view, then, is that once your basic needs are met, satisfaction should matter more than earning as much as possible.$zp$, 199),
($zp$q33-living-with-parents-after-university$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Home or independence?

In Uzbekistan, most young people live with their parents until they get married. In many Western countries, young people leave home at eighteen. I think both ways have advantages, but living independently for some time is very useful.

When you live alone, you learn many important skills. You have to cook, clean, pay bills and plan your money. For example, my friend moved to Tashkent to study and rented a flat. At first it was difficult, but now she is very organised and responsible.

Living alone also gives you freedom. You can make your own decisions and live the way you want.

However, living with parents also has advantages. It is much cheaper, so young people can save money for the future. Also, families can support each other. Parents help with advice, and young people can help their parents when they get older. In our culture, this is very important.

In my opinion, the best way is to try living independently for a few years, for example while studying at university. After that, young people can decide what is better for them and their families.$zp$, 188),
($zp$q33-living-with-parents-after-university$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is it time to leave the nest?

Attitudes to this question vary enormously between cultures. In Uzbekistan, living with parents until marriage is considered perfectly normal, whereas in many Western countries a twenty-five-year-old still at home might be gently teased. Personally, I believe that a period of independent living is extremely valuable, even within a close family culture.

Living alone forces young people to develop skills that are easy to postpone at home. Managing a budget, cooking, dealing with landlords and organising daily life all build a kind of maturity that cannot be taught. Many people also find that independence gives them the confidence to make their own decisions rather than simply following family expectations.

Nevertheless, the benefits of staying at home should not be underestimated. Rent in large cities is expensive, and living with parents allows young people to save for a home or further education. In addition, the mutual support between generations, especially as parents grow older, is an important part of our culture.

The ideal, in my view, is a balance. Spending a few years living independently, perhaps during university, need not weaken family ties. If anything, it often helps young people appreciate their families more.$zp$, 199),
($zp$q34-a-world-without-cash$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Goodbye to cash?

In my city, I now pay for almost everything with my phone, from coffee to taxis. However, I do not think cash should disappear completely.

Paying by card or phone has many advantages. It is fast and easy, and you do not need to carry a heavy wallet or count coins. It is also safer, because if someone steals your card, you can block it immediately. Also, it is easy to see how much money you have spent each month in your banking app.

However, a world without cash would create problems for some people. Many elderly people do not use smartphones or bank cards, and they prefer cash. In some villages, there are still few shops that accept cards, and the internet does not always work well.

Another problem is technology. If the bank's system stops working or your phone battery dies, you cannot pay for anything. Some people also worry that banks and governments can see everything they buy.

In conclusion, I think cards and apps are the future, but cash should stay as an option for people who need it.$zp$, 186),
($zp$q34-a-world-without-cash$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Should we say goodbye to cash?

In Tashkent, it is now possible to go weeks without touching a banknote. While I welcome the convenience of digital payments, I believe a completely cashless society would create as many problems as it solves.

The advantages are easy to see. Paying by card or phone is quick, and it is safer than carrying large amounts of money, since a stolen card can be blocked in seconds. Digital payments also make it harder to hide income from tax authorities and easier for individuals to keep track of their spending.

However, abolishing cash would leave certain groups behind. Many elderly people are not comfortable with smartphones, and in rural areas internet access and card terminals remain unreliable. For them, cash is not old-fashioned but essential.

There are wider concerns too. A cashless system depends entirely on technology, so a power cut or technical failure could leave people unable to buy food. Moreover, every digital payment leaves a record, which raises serious questions about privacy.

For these reasons, I would argue that digital payments should continue to grow, but cash should remain available for those who need or simply prefer it.$zp$, 195),
($zp$q35-should-zoos-exist$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think zoos can be useful, but only if they treat animals well.

There are some good reasons for zoos. Firstly, they help protect animals that are in danger. Some animals, such as certain types of tigers, might disappear without zoos, because zoos help them have babies safely. Secondly, zoos are educational. When children see real animals, they become more interested in nature and want to protect it. I still remember my first visit to the zoo with my school when I was seven.

However, many zoos are not good places for animals. The cages are often small, and animals cannot run, swim or hunt like they do in the wild. Some animals look bored or sad, and they walk in the same circle all day. I think this is cruel, especially for big animals like elephants and lions.

In my opinion, old and small zoos should be closed or improved. Modern zoos should have large areas that look like the animals' natural homes, and they should focus on protecting endangered animals, not on entertaining visitors.

So zoos can exist, but animals' needs must always come first.$zp$, 187),
($zp$q35-should-zoos-exist$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Zoos are a subject on which I have genuinely mixed feelings. On balance, though, I believe they can still play a valuable role, but only if they change dramatically from the traditional model.

The strongest argument in their favour is conservation. Well-run zoos have helped save several species from extinction through carefully managed breeding programmes, and some have successfully returned animals to the wild. They also allow children to see animals up close, which can inspire a lifelong interest in protecting nature.

At the same time, it is impossible to ignore the suffering that poor zoos cause. Large, intelligent animals such as elephants and big cats often show clear signs of stress in captivity, such as pacing back and forth for hours. No small enclosure can replace the vast territory these animals would cover in the wild.

The answer, in my view, is not to abolish zoos but to reinvent them. They should concentrate on endangered species, provide spacious environments that resemble natural habitats and stop keeping animals that cannot live well in captivity. Zoos that exist mainly for entertainment, however, have no place in the modern world.$zp$, 188),
($zp$q36-advertising-for-children$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Should adverts for children be banned?

Today, children see adverts everywhere: on TV, on YouTube and even in mobile games. In my opinion, some types of advertising for children should be banned or strictly controlled.

Firstly, children cannot understand that adverts want to sell them something. They believe everything they see. For example, when my little cousin sees an advert for a new toy, she cries until her parents buy it. This puts a lot of pressure on families, especially those who do not have much money.

Secondly, many adverts for children are for unhealthy food, like sweets, chips and fizzy drinks. These adverts use cartoon characters and bright colours, so children want this food more. This can lead to health problems such as obesity.

However, banning all advertising may be too difficult, because the internet is very big and many adverts come from other countries. Also, some adverts give useful information, for example about books or educational games.

I think the government should ban adverts for unhealthy food during children's programmes. Parents should also teach their children that adverts do not always tell the truth.$zp$, 186),
($zp$q36-advertising-for-children$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is advertising to children fair?

Children today are surrounded by advertising, much of it cleverly disguised as entertainment. While a complete ban may be unrealistic, I strongly believe that advertising aimed at young children should be tightly restricted.

The central problem is that young children cannot recognise persuasion. Research suggests that until around the age of eight, many children do not understand that an advert is designed to sell them something. Using this lack of awareness to create desire seems fundamentally unfair, and it places considerable pressure on parents who cannot afford every product their children demand.

The issue is particularly serious when it comes to food. Adverts for sweets, snacks and sugary drinks frequently use cartoon characters and games to attract young audiences, contributing to unhealthy eating habits at an age when they are formed.

Enforcing a total ban would be difficult, especially online, where many adverts come from abroad and influencers blur the line between content and marketing. Nevertheless, governments could prohibit junk food advertising during children's programmes and require online platforms to label promotional content clearly. Alongside this, parents and schools have an important role in teaching children to question what they see.$zp$, 196),
($zp$q37-should-sport-be-compulsory-at-school$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, sport should be compulsory at school, but students should be able to choose which sport they do.

The main reason is health. Many young people spend most of the day sitting at school and then sitting at home with their phones or computers. For some of them, PE lessons are the only exercise they get. Regular exercise helps children stay healthy, sleep better and concentrate more in other lessons.

Sport also teaches important life skills. In team sports like football or volleyball, students learn to work together, follow rules and accept losing. These skills are useful in the future, at university and at work.

However, I understand why some students do not like PE. Not everyone is good at running or football, and some students feel embarrassed when they are always the last. This can make them hate sport for the rest of their lives.

So I think schools should offer different activities, such as dancing, swimming, yoga or chess, and let students choose. In this way, everyone can find something they enjoy, and they will continue to be active even after they finish school.$zp$, 188),
($zp$q37-should-sport-be-compulsory-at-school$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I firmly believe that physical activity should remain compulsory, although schools need to rethink how it is delivered.

The case for compulsory sport rests largely on health. Young people today are far less active than previous generations, spending long hours sitting in classrooms and in front of screens. For many, school PE lessons represent their only regular exercise. Physical activity also has well-documented benefits for concentration and mental wellbeing, so it may even improve academic performance.

Beyond health, team sports teach lessons that are difficult to learn elsewhere: how to cooperate, how to handle defeat and how to persevere when something is difficult.

However, the students who object to PE often have a point. Traditional lessons tend to favour the naturally athletic, while others are left feeling clumsy or humiliated, sometimes developing a dislike of exercise that lasts into adulthood. Forcing everyone to play the same competitive games can therefore be counterproductive.

The solution is to keep activity compulsory while offering genuine choice. Options such as dance, swimming, martial arts or yoga would allow every student to find something they enjoy. The real goal is not to produce athletes but to create adults who stay active for life.$zp$, 198),
($zp$q38-online-shopping-or-local-shops$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Online or in person?

I do some shopping online and some in local shops, but for most things I still prefer real shops and markets.

Online shopping is very convenient. You can buy things at any time, compare prices quickly and get your order delivered to your door. I usually buy books and electronics online, because they are often cheaper and the choice is much bigger.

However, for clothes and food I prefer local shops. When I buy clothes in a shop, I can try them on and check the quality. Online, I often get the wrong size and have to send things back. For food, nothing is better than our local bazaar. The fruit and vegetables are fresh, and I can talk to the sellers, who know me and sometimes give me a discount.

I also think it is important to support local shops. They give jobs to people in our area and make our neighbourhood more friendly and alive. If everyone shops online, many small shops will close.

In conclusion, online shopping is useful for some things, but we should not forget local shops and markets.$zp$, 188),
($zp$q38-online-shopping-or-local-shops$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why I still shop at the bazaar

Online shopping has undoubtedly made life easier. Even so, for many purchases I still prefer local shops and markets, and I think we lose something important if we abandon them entirely.

For certain items, buying online makes perfect sense. For books or electronics, the wider choice and lower prices are hard to resist, and having goods delivered saves considerable time.

Clothing and food, however, are a different matter. Being able to try clothes on and feel the fabric avoids the frustration of returning items that do not fit. As for food, the experience of visiting my local bazaar simply cannot be replicated online. The produce is fresher, I can choose exactly what I want, and the stallholders, who have known my family for years, often offer advice on what is in season.

Beyond convenience, there is a wider issue. Local shops provide employment and give neighbourhoods their character and sense of community. Each time we choose an online giant over a local business, we contribute to a quieter, emptier high street. Shopping locally, at least some of the time, seems a small price to pay for keeping communities alive.$zp$, 196),
($zp$q39-why-study-history$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Is history still important?

Many students think history is boring because they only remember dates and names. However, I believe history is one of the most important subjects at school.

Firstly, history helps us understand the world today. Many problems in the modern world, such as wars between countries, started many years ago. If we know their history, we can understand why they happen.

Secondly, history teaches us to learn from the past. People made many mistakes in history, and we can avoid repeating them. For example, by studying how diseases spread in the past, countries can prepare better for new ones.

Thirdly, history helps us know who we are. When I learned about the great scientists of Central Asia, like Al-Khwarizmi and Ibn Sina, I felt proud of my country and wanted to study harder.

Of course, modern subjects like IT and business are also very important for our future jobs. But I think the problem is not history itself, but how it is taught. Teachers should use films, stories and trips to museums to make lessons more interesting.

In conclusion, history is not just about the past. It helps us build a better future.$zp$, 196),
($zp$q39-why-study-history$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why the past still matters

It is easy to see why many students regard history as less useful than subjects like IT or business, which seem to lead directly to jobs. I would argue, however, that history remains one of the most valuable subjects in the curriculum.

First and foremost, history explains the present. Current conflicts, borders and even everyday traditions cannot be properly understood without knowing how they came about. A citizen who lacks this knowledge is far more easily misled by simplified or distorted versions of events.

History also develops skills that employers increasingly value. Studying the past involves comparing sources, recognising bias and building a reasoned argument from incomplete evidence, abilities that are just as useful in business or journalism as in a history classroom.

Finally, history gives people a sense of identity. Learning about the scholars of Central Asia, such as Al-Khwarizmi, whose work laid foundations for modern algebra, can inspire young people and connect them to a long intellectual tradition.

If students find history boring, the problem lies largely in teaching methods that rely on memorising dates. Taught through stories, debates and real sources, it can be among the most engaging subjects of all.$zp$, 199),
($zp$q40-older-people-and-technology$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I think both sides are responsible. Older people should try to learn, but companies, governments and families must also help them.

Today, many important services are online. People pay bills, book doctors' appointments and talk to their families through apps. If older people do not learn to use technology, they will have problems in everyday life and may feel lonely. For example, my grandmother learned to use video calls during the pandemic, and now she talks to her grandchildren abroad every week.

However, it is not easy for older people to learn new technology. Many apps are difficult, the text is too small, and things change very often. Some older people also worry about making mistakes or losing money online.

That is why companies should make simple apps with big buttons and clear instructions. Banks and government offices should also keep some services available by phone or in person. In addition, families and young volunteers can teach older people step by step.

In conclusion, older people should try to learn new technology, but they need patience and support from everyone around them.$zp$, 182),
($zp$q40-older-people-and-technology$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$In my opinion, it is unfair to put the burden entirely on older people. While they should certainly be encouraged to learn, much of the responsibility lies with those who design and provide digital services.

There is no doubt that digital skills are becoming essential. Banking, healthcare appointments and many government services are increasingly available only online, and older people who cannot use them risk being excluded. Technology can also greatly reduce loneliness. My own grandmother, who once refused to touch a smartphone, now speaks to her grandchildren abroad by video every week.

However, learning new technology later in life is genuinely difficult. Many apps are designed with young users in mind, featuring small text, confusing menus and frequent updates. Understandable fears about online fraud also make many older people reluctant to try.

Companies should therefore design services that are simple and accessible to everyone, while banks and public offices should continue to offer support by phone and in person. Free community classes, perhaps run by young volunteers, could also make a real difference.

Ultimately, digital progress should not leave anyone behind. A society that moves its services online has a responsibility to make sure everyone can use them.$zp$, 199),
($zp$q41-should-museums-be-free$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Should we pay to visit museums?

In my opinion, museums should be free, or at least very cheap, for local people, students and children.

The main reason is that museums are important for education. They help people learn about history, art and science in an interesting way. If tickets are expensive, many families with low incomes will never visit, and their children will miss this chance. For example, when my school organised a free trip to the State Museum of History, many of my classmates went to a museum for the first time.

Also, free museums attract more visitors, and this is good for the whole city. People can visit many times, not just once, and they may spend money in museum cafes and shops.

However, museums need money to protect old objects, pay staff and organise new exhibitions. If they are free, the government must pay for everything, and this is not always possible.

So I think the best solution is to make museums free for children, students and local people, but ask foreign tourists to pay a small fee. This way, museums can get some money and stay open to everyone.$zp$, 193),
($zp$q41-should-museums-be-free$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Culture for everyone?

Museums hold the shared heritage of a nation, so in principle I believe access to them should be free, although a flexible approach may be more realistic.

The strongest argument for free entry is that culture should not be a privilege of the wealthy. Even a modest ticket price can discourage families on low incomes from visiting, which means their children miss out on experiences that can spark a lifelong interest in history or art. Countries that have abolished entry fees, such as the UK for its national museums, have generally seen visitor numbers rise considerably.

On the other hand, museums are expensive to run. Conserving fragile objects, employing specialist staff and organising exhibitions all require stable funding. If entry is free, that money must come from taxes, sponsors or donations, none of which is guaranteed.

A sensible compromise would be to offer free entry to children, students and local residents, while charging international tourists, who are usually willing and able to pay. Special exhibitions could also carry a separate fee. In this way, museums could remain open to the communities they serve without struggling to survive financially.$zp$, 191),
($zp$q42-keeping-traditional-crafts-alive$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Should we save traditional crafts?

Uzbekistan is famous for its beautiful crafts, such as Rishtan pottery, Margilan silk and Bukhara embroidery. I believe it is very important to keep these crafts alive.

Firstly, traditional crafts are part of our history and culture. They show the skills and creativity of our grandparents. If young people stop learning them, these skills will disappear forever, and we will lose an important part of who we are.

Secondly, crafts can give people jobs. Many tourists come to Uzbekistan to buy handmade things, and good craftsmen can earn a lot of money.

However, it is true that many young people are not interested. They think crafts are old-fashioned and prefer to work in offices or IT companies.

I think there are several ways to solve this problem. Schools could organise craft lessons, so children can try them. Masters could use social media to show their work and sell it online. Also, young designers could mix traditional crafts with modern styles, for example by making phone cases with traditional patterns.

In conclusion, traditional crafts are our treasure, and we must find new ways to make young people love them.$zp$, 193),
($zp$q42-keeping-traditional-crafts-alive$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Can old crafts have a future?

From the silk workshops of Margilan to the blue ceramics of Rishtan, Uzbekistan's traditional crafts are admired far beyond its borders. I am convinced that preserving them matters, not out of nostalgia, but because they still have a great deal to offer.

These crafts represent centuries of accumulated knowledge, often passed down within families from one generation to the next. Once a master craftsman retires without an apprentice, techniques that took hundreds of years to develop can vanish almost overnight. Beyond their cultural value, crafts also have real economic potential, as tourists and international buyers increasingly seek authentic, handmade products.

The challenge is that many young people see these professions as poorly paid and old-fashioned. Simply telling them to value tradition is unlikely to change their minds.

What might work instead is making crafts relevant to modern life. Collaborations between craftspeople and young designers can produce items that appeal to contemporary buyers, while online platforms allow artisans to sell directly to customers worldwide. Short courses in schools and cultural centres could also give children hands-on experience. If crafts can offer a decent living and a sense of pride, young people will follow.$zp$, 198),
($zp$q43-banning-single-use-plastic$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I strongly believe that single-use plastic should be banned, or at least strictly limited.

The main problem is that plastic does not disappear. A plastic bag can stay in nature for hundreds of years. In my city, I often see plastic bags in trees, rivers and parks, and it looks terrible. Plastic is also dangerous for animals, because they eat it or get caught in it.

Secondly, most single-use plastic is not really necessary. We can use cloth bags for shopping, metal or paper straws, and our own cups for coffee. These things are cheap and easy to find. For example, my family has used cloth bags for two years, and it is not difficult at all.

Some people say bans are inconvenient, especially at the beginning. This is true, but people get used to new habits quickly. Others say a ban in one country cannot save the planet. However, if every country does a little, the result can be big.

In conclusion, I think governments should ban the most common plastic items and help people use better alternatives. Our planet is more important than a few minutes of convenience.$zp$, 190),
($zp$q43-banning-single-use-plastic$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I firmly support banning the most common single-use plastic items, although I accept that bans alone will not solve the problem.

The case for action is compelling. Plastic bags, cups and straws are typically used for a few minutes but can remain in the environment for centuries, breaking down into tiny particles that enter rivers, soil and eventually our food. Anyone who has walked along a riverbank in a large city will have seen how much of this waste ends up in nature.

Critics argue that such bans are inconvenient. Yet experience from countries that have introduced them suggests that people adapt remarkably quickly, especially when affordable alternatives such as cloth bags are widely available. Others claim that one country's efforts make little difference globally. While that may be true in isolation, environmental progress has always depended on individual countries taking the first step.

That said, bans should be part of a wider strategy. Improving recycling systems, encouraging manufacturers to reduce packaging and educating the public are equally important. A ban on plastic bags achieves little if supermarket shelves remain full of products wrapped in several layers of plastic.$zp$, 189),
($zp$q44-are-exams-and-grades-necessary$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, exams and grades are necessary, but schools should not depend only on them.

Exams have some important advantages. They motivate students to study and revise what they have learned. Without exams, many students, including me, would probably study much less. Grades also help teachers, parents and universities to see students' progress and compare them fairly.

However, exams also cause a lot of stress. Before important exams, many students cannot sleep well, and some feel very anxious. Also, one exam cannot show everything a student can do. For example, my friend is very creative and good at projects, but she always gets nervous in exams and gets low marks.

Another problem is competition. When students only think about grades, they stop helping each other and see their classmates as rivals.

I think schools should use different ways to check progress. Projects, presentations and teamwork can show skills that exams cannot. Teachers could also give more feedback, not only numbers.

In conclusion, exams are useful, but they should be only one part of assessment. A mix of methods is fairer and less stressful for students.$zp$, 186),
($zp$q44-are-exams-and-grades-necessary$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Exams and grades are an imperfect tool, but I am not convinced we could do without them entirely. What we need is a more balanced system rather than their abolition.

There are good reasons why exams have survived for so long. They provide a clear goal that motivates many students to revise systematically, and they offer universities and employers a relatively objective way to compare candidates from different schools. Without some form of standardised assessment, decisions about admission could become far less transparent.

However, the problems with an exam-centred system are hard to ignore. A single test taken on one stressful day can hardly capture a student's full range of abilities. Students who are creative, practical or simply anxious under pressure are often disadvantaged. Moreover, an obsession with grades can encourage memorisation over genuine understanding and turn classmates into competitors.

A fairer approach would combine exams with other forms of assessment, such as projects, presentations and portfolios of work collected over the year. Regular written feedback would also help students understand how to improve, which a single number rarely does. Assessment, after all, should support learning rather than simply rank students.$zp$, 191),
($zp$q45-should-students-choose-their-own-subjects$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Let students choose?

In most schools in Uzbekistan, all students study the same subjects until they finish school. I think older students, for example from the age of fifteen, should be allowed to choose some of their subjects.

Firstly, students have different interests and talents. Some love science, while others are better at languages or art. If they can choose, they will study subjects they enjoy, and they will work harder. For example, my friend wants to become a doctor, but she spends many hours on subjects she will never use.

Secondly, choosing subjects helps students prepare for university. If they focus on subjects connected to their future career, they will be better prepared for entrance exams.

However, there are some risks. Some teenagers do not know what they want to do in the future, and they may choose easy subjects instead of useful ones. Also, a general education is important, because it helps us understand the world.

So I think the best system is a mix. All students should study important subjects like maths and their native language, but they should also be able to choose two or three subjects they are interested in.$zp$, 195),
($zp$q45-should-students-choose-their-own-subjects$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Freedom to choose?

Few teenagers enjoy every subject on the timetable, and it seems reasonable to ask whether older students should have more say in what they study. In my view, allowing a degree of choice from around the age of fifteen would benefit both students and schools.

The most obvious advantage is motivation. Students who study subjects that genuinely interest them tend to work harder and achieve better results. Giving them some control over their education also prepares them for the independent decisions they will face at university and in work.

Specialising earlier can also be practical. A student determined to study medicine, for instance, would gain far more from additional hours of biology and chemistry than from subjects with little connection to their goals, particularly with competitive entrance exams ahead.

Nevertheless, choice should have limits. Many fifteen-year-olds are still unsure about their future, and some may simply choose the subjects they consider easiest. A broad education also has value in itself, helping young people become informed citizens.

The best solution, therefore, would be a compulsory core of essential subjects, combined with a number of options. This would give students freedom without sacrificing a solid general education.$zp$, 198),
($zp$q46-volunteering-abroad$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Is volunteering abroad really helpful?

Volunteering abroad has become very popular among young people. In my opinion, it can be a great experience, but volunteers must choose their projects carefully.

For the volunteers themselves, there are many benefits. They learn about a new culture, improve their language skills and become more independent. They also understand that many people in the world live in difficult conditions. For example, my cousin volunteered in Kenya for three months, and she says it changed her life.

However, I partly agree that some projects do not really help local people. Some volunteers stay only one or two weeks, which is not enough to do anything useful. Also, many young volunteers do not have special skills. For example, someone without experience cannot build a good school or teach children well.

So I think volunteers should do some research before they go. They should choose projects that local people really need and stay for a longer time. It is also better to use the skills they already have, such as teaching English or IT.

In conclusion, volunteering abroad can help everyone, but only if it is done in the right way.$zp$, 194),
($zp$q46-volunteering-abroad$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Who really benefits from volunteering abroad?

Volunteering overseas is often presented as a win-win experience. I believe it can be genuinely valuable, but only when volunteers put the needs of local communities before their own.

There is no doubt that volunteers themselves gain a great deal. Living in an unfamiliar culture builds independence, adaptability and a deeper understanding of global inequality. Many return home with a lasting commitment to helping others.

The impact on host communities, however, is far less certain. Short-term volunteers, especially those without relevant skills, may contribute very little. A teenager with no construction experience is unlikely to build a better school than local workers, who could have been paid for the job instead. In the case of programmes involving young children, a constant stream of volunteers who leave after a few weeks may even cause harm.

For these reasons, anyone considering volunteering abroad should research organisations carefully, choose projects led by local people and commit to a meaningful period of time. Ideally, they should offer skills that are genuinely in short supply. Done thoughtfully, volunteering can make a real difference; done carelessly, it risks becoming little more than an expensive holiday.$zp$, 195),
($zp$q47-gym-or-outdoor-exercise$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Gym or outdoors?

I have tried both, and I think outdoor exercise is better for most people, although gyms also have some advantages.

The biggest advantage of outdoor exercise is that it is free. You do not need to pay for a membership, and you can start at any time. You only need good shoes. Also, being outside in fresh air and nature makes you feel happier and less stressed. When I run in the park in the morning, I feel full of energy for the whole day.

Another advantage is that outdoor exercise is more interesting. You can choose different routes and see new places, so you do not get bored.

However, gyms are better in some situations. In winter or bad weather, it is difficult to exercise outside. Gyms also have special equipment and trainers who can help beginners and show them how to do exercises correctly.

In my opinion, the best idea is to exercise outdoors when the weather is good and go to the gym in winter. The most important thing is not where you exercise, but that you do it regularly.$zp$, 186),
($zp$q47-gym-or-outdoor-exercise$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why I took my workout outside

For years, I paid for a gym membership I rarely used. Switching to outdoor exercise transformed my routine, and while gyms certainly have their place, I now believe exercising outdoors suits most people better.

Its most obvious advantage is cost: a pair of decent trainers is all you need. Yet the benefits go beyond money. Exercising in green spaces has been linked to lower stress levels and improved mood, and in my experience, a morning run in the park is far more refreshing than an hour on a treadmill facing a wall. The changing scenery also makes it easier to stay motivated over time.

That said, gyms offer things that the outdoors cannot. Specialised equipment makes it much easier to build strength in a structured way, and qualified trainers can help beginners avoid injury. In winter, when temperatures drop below freezing, a warm gym can be the difference between exercising and not exercising at all.

Ultimately, the best form of exercise is the one you will actually stick to. For me, that means running outdoors most of the year and returning to the gym only when the weather leaves no alternative.$zp$, 197),
($zp$q48-renting-or-buying-a-home$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my country, most people want to buy their own home, and I agree that owning a home is better in the long term. However, renting can be a good choice for young people.

There are many advantages of buying a home. Firstly, you do not have to pay rent every month to another person, so in the future you save a lot of money. Secondly, you feel safe, because nobody can ask you to leave. You can also decorate and change your home as you like.

However, buying a flat is very expensive, especially in big cities like Tashkent. Many young people do not have enough money, and they must take a big loan from a bank. Paying this loan for twenty years can be very stressful.

Renting has some good points too. It is more flexible, so young people can move easily if they find a new job in another city. They also do not need to pay for big repairs.

In my opinion, young people should rent while they study and start their careers. When they have a stable job and some savings, they can buy their own home.$zp$, 192),
($zp$q48-renting-or-buying-a-home$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$In Uzbekistan, owning a home is often seen as essential, and renting into one's thirties can be viewed almost as a failure. While I understand this attitude, I believe that renting is often the wiser choice for young people, at least initially.

Buying a home certainly has long-term advantages. Instead of paying rent to a landlord, owners gradually build up an asset, and they enjoy a level of security and freedom that tenants rarely have. Being able to renovate and decorate as you wish also makes a house feel truly like a home.

However, for many young people, buying too early can be a financial trap. Property prices in large cities have risen sharply, and taking out a mortgage that lasts for decades can limit career choices and create years of financial pressure.

Renting, by contrast, offers flexibility. Young professionals can move for a better job, try living in different areas and avoid unexpected repair costs.

In my view, the sensible approach is to rent while building a career and saving for a substantial deposit. Buying a home is a major commitment, and it makes far more sense once a person's income and plans have become stable.$zp$, 197),
($zp$q49-should-public-transport-be-free$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Free buses for everyone?

Traffic jams and air pollution are big problems in many cities, including Tashkent. In my opinion, making public transport free, or much cheaper, would be a good idea.

Firstly, if buses and the metro are free, more people will leave their cars at home. This means fewer traffic jams and cleaner air. Secondly, free transport helps people with low incomes. Students, pensioners and workers with small salaries spend a lot of money on transport every month, so free travel would make their lives easier.

However, there are some problems. The city must pay for drivers, fuel and new buses, and this costs a lot of money. If the city has no money, the quality of transport may become worse. Also, if public transport becomes too crowded, people will go back to their cars.

In my opinion, the city should start step by step. For example, transport could be free for students and pensioners first, and cheaper for everyone else. At the same time, the city must buy more buses and build new metro lines.

In conclusion, free public transport is a good idea, but it must be planned carefully.$zp$, 193),
($zp$q49-should-public-transport-be-free$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Can free transport solve our traffic problems?

As traffic worsens, the idea of free public transport has become increasingly attractive. While I support the aim, I believe that quality and reliability matter more than price.

The potential benefits are significant. Removing fares could persuade some drivers to leave their cars at home, reducing congestion and air pollution. It would also be a powerful form of social support, since transport costs take up a large share of income for students, pensioners and low-paid workers.

However, the evidence from cities that have tried it is mixed. In some cases, free transport mainly attracted people who had previously walked or cycled, rather than drivers. Meanwhile, the loss of ticket revenue must be covered elsewhere, often by taxpayers, and underfunded systems quickly become overcrowded and unreliable.

People generally choose cars because public transport is too slow or inconvenient, not because it is too expensive. For this reason, I would argue that investment should come first: more frequent buses, new metro lines and dedicated bus lanes. Free or discounted fares for students and pensioners would be a sensible next step, but making transport free for everyone should not come at the expense of quality.$zp$, 199),
($zp$q50-should-governments-control-what-we-eat$zp$, $zp$2$zp$, $zp$b$zp$, $zp$This is a difficult question. In my opinion, governments should help people eat more healthily, but they should not control everything.

On the one hand, unhealthy food causes serious problems. Many people, including children, eat too much sugar and fast food, and this leads to obesity and other illnesses. These illnesses cost the government a lot of money for hospitals and treatment. So it makes sense for governments to take some action. For example, a tax on sugary drinks can make people buy them less often.

On the other hand, I believe adults should be free to choose what they eat. If someone wants to drink cola sometimes, it is their decision. Also, taxes on junk food can be unfair to poor families, because healthy food is often more expensive.

I think the best way is to educate people and make healthy food cheaper. Schools should teach children about nutrition and serve healthy lunches. The government could also make fruit and vegetables cheaper and put clear information about sugar on food packages.

In conclusion, governments should guide people towards healthy choices, but the final decision should be personal.$zp$, 188),
($zp$q50-should-governments-control-what-we-eat$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Few people like being told what to eat, but I believe governments have both the right and the responsibility to encourage healthier diets, provided they do so in a fair way.

The case for intervention is strong. Diets high in sugar and processed food are closely linked to obesity, diabetes and heart disease, and treating these conditions places an enormous burden on public health systems. Since society as a whole bears these costs, it seems reasonable for governments to act. Sugar taxes in several countries have led manufacturers to reduce the sugar content of their drinks, which shows that such measures can work.

That said, there are valid concerns. Adults should be free to make their own choices, and heavy-handed rules can feel patronising. Taxes on unhealthy food may also hit low-income families hardest, especially when fresh, healthy food is relatively expensive.

The most effective approach, in my view, combines gentle pressure with practical support. Clear labelling, healthy school meals and nutrition education help people make informed decisions, while subsidies for fruit and vegetables would make the healthy option affordable for everyone. Rather than banning or punishing, governments should aim to make the healthy choice the easy one.$zp$, 198),
($zp$q51-is-reading-fiction-a-waste-of-time$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Are novels a waste of time?

I hear this opinion quite often, but I completely disagree. I believe reading fiction is very useful, not only enjoyable.

Firstly, novels help us understand other people. When we read a story, we see the world through the eyes of different characters. We understand their feelings, problems and decisions. This helps us become more patient and kind in real life.

Secondly, fiction improves our language. Novels are full of interesting words and expressions. For example, I started reading Harry Potter in English two years ago, and my vocabulary and reading speed improved a lot. Non-fiction books often use simpler and more technical language.

Thirdly, reading novels is a great way to relax. After a long day, a good story helps me forget my problems and sleep better.

Of course, non-fiction books are also important. They give us knowledge and practical advice for our studies and careers. I read both types of books.

In conclusion, I do not think fiction is a waste of time. A good novel can teach us as much as a textbook, just in a different way.$zp$, 186),
($zp$q51-is-reading-fiction-a-waste-of-time$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$In defence of the novel

The idea that fiction is a waste of time seems to be growing, particularly among people who see every hour as an opportunity for self-improvement. I could not disagree more.

For one thing, novels develop a skill that no textbook can teach: the ability to imagine life from another person's point of view. By following characters whose backgrounds and choices differ from our own, we gradually become better at understanding the people around us. Several psychological studies have even suggested a link between reading fiction and greater empathy.

Fiction also enriches language in a way that most non-fiction does not. Novelists choose words with great care, and regular readers absorb an enormous range of vocabulary and structures almost without noticing. My own English improved more from reading novels than from any grammar book.

None of this means that non-fiction lacks value. Books on science, history or business can be informative and genuinely inspiring, and I read them regularly.

Still, reducing reading to the collection of useful facts misses the point. Fiction helps us understand ourselves and others, and that is hardly a waste of time.$zp$, 190),
($zp$q52-pets-in-flats$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, people should be allowed to keep pets in flats, but they must follow some rules.

Pets bring a lot of happiness to people. They help people feel less lonely, especially elderly people who live alone. Dogs also make their owners go for walks every day, which is good for their health. For example, my neighbour is a pensioner, and her little dog is like a family member for her.

Pets can also teach children to be responsible. When children feed and take care of a pet, they learn to think about others.

However, I understand why some neighbours complain. Some dogs bark all day when their owners are at work, and some owners do not clean up after their pets in the lift or the courtyard. This is not fair to other people.

So I think there should be clear rules. Owners should keep their pets clean and quiet, and they should not leave big dogs alone all day in small flats. Also, people should think carefully before getting a big dog if they live in a small flat.

In conclusion, pets are fine in flats if owners are responsible.$zp$, 193),
($zp$q52-pets-in-flats$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$I believe people should be free to keep pets in flats, but with that freedom comes a responsibility to consider both the animal and the neighbours.

The benefits of pet ownership are well established. For people living alone, particularly the elderly, a pet can provide companionship and a reason to stay active. Dog owners are naturally encouraged to walk every day, and many families find that caring for an animal teaches children patience and responsibility.

At the same time, the complaints of neighbours are often entirely justified. A dog left alone for ten hours a day may bark constantly, and owners who fail to clean up after their animals in shared spaces quickly create resentment. It is also worth asking whether a small flat is a suitable home for a large, energetic breed.

Rather than banning pets, residents' associations could introduce sensible rules, for instance requiring owners to keep shared areas clean and to address persistent noise. Prospective owners, for their part, should choose animals that suit their living space and daily routine.

Ultimately, the problem is rarely the pet itself but the way it is looked after.$zp$, 188),
($zp$q53-studying-abroad-or-at-home$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Should you study abroad?

Many of my friends want to study in another country, such as South Korea, Germany or the USA. I think studying abroad has many advantages, but it is not the right choice for everyone.

The first advantage is the quality of education. Some foreign universities have excellent teachers, modern laboratories and well-known degrees. Students can also improve their foreign language very quickly, because they use it every day.

Secondly, living abroad helps young people become independent. They learn to cook, manage money and solve problems alone. They also meet people from different countries and learn about new cultures.

However, there are also disadvantages. Studying abroad is very expensive, and not every family can pay for it. Many students also feel homesick and lonely, especially in the first year. In addition, some foreign degrees are not always useful for jobs in Uzbekistan.

Today, there are also good international universities in Tashkent, where students can get a foreign degree without leaving home.

Personally, I would choose to study in Uzbekistan for my bachelor's degree, because it is cheaper and I can stay with my family. Then I would like to do a master's degree abroad.$zp$, 197),
($zp$q53-studying-abroad-or-at-home$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Is a foreign degree worth it?

For many young people in Uzbekistan, studying abroad represents the ultimate opportunity. Having weighed up the options carefully, I believe it can be immensely rewarding, but it is far from the only route to a good education.

The advantages are significant. Leading universities abroad offer access to world-class research, specialist facilities and international networks that can shape an entire career. Living in another country also forces students to become independent and adaptable, while daily immersion in a foreign language develops fluency far faster than any classroom.

However, the drawbacks deserve equal attention. Tuition and living costs can place an enormous financial burden on families, and many students struggle with loneliness and culture shock. There is also a risk that a degree from abroad may not match the requirements of employers at home.

Meanwhile, the growing number of international universities in Tashkent means that students can now earn internationally recognised degrees without leaving the country.

For these reasons, my own plan is to complete my bachelor's degree at home and apply for a master's abroad. By then, I will be more mature, and the experience is likely to be far more focused and valuable.$zp$, 199),
($zp$q54-is-failure-important$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Why failure is not the end

Nobody likes to fail. But I strongly believe that failure can be very useful, and it is often an important step on the way to success.

Firstly, we learn more from our mistakes than from our successes. When we fail, we have to think about what went wrong and how to do better next time. For example, I failed my driving test the first time because I was too nervous. I practised more, learned to stay calm and passed easily the second time.

Secondly, failure makes us stronger. People who have failed and tried again know that problems are not the end of the world. They become more confident and are not afraid of new challenges.

Also, many famous people failed many times before they became successful. Their stories show that we should never give up.

However, failure can also be painful, and some people lose their motivation after a big mistake. That is why it is important to have support from family and friends.

In conclusion, we should not be afraid of failure. Instead, we should see it as a chance to learn and grow.$zp$, 192),
($zp$q54-is-failure-important$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$The surprising value of failure

Most of us are taught from an early age to avoid mistakes. Yet I believe that failure, handled well, is one of the most valuable experiences a person can have.

The main reason is that failure forces reflection. Success rarely makes us stop and ask why things went well, whereas a setback demands that we analyse what went wrong. When I failed my first attempt at a university entrance exam, it was painful, but it made me completely rethink how I studied, and I passed comfortably the following year.

Failure also builds resilience. People who have recovered from setbacks tend to be less afraid of taking risks, and it is often those risks that lead to real achievement. Many entrepreneurs, scientists and artists failed repeatedly before their breakthroughs.

That is not to romanticise failure. It can be discouraging and, in some situations, costly. Much depends on whether people have the support and opportunity to try again.

The real danger, I would argue, is not failing but being so afraid of it that we never attempt anything difficult. Learning to treat mistakes as lessons is perhaps the most important skill of all.$zp$, 196),
($zp$q55-can-online-videos-replace-teachers$zp$, $zp$2$zp$, $zp$b$zp$, $zp$I do not agree that online videos will replace teachers, although they are very useful for learning.

It is true that online videos have many advantages. They are usually free, and students can watch them at any time. If you do not understand something, you can watch the video again and again. For example, when I prepared for my IELTS exam, I watched many YouTube videos about writing and speaking, and they helped me a lot.

However, videos cannot do everything a teacher does. A teacher can see when students are confused and explain the topic in a different way. Teachers can also answer questions, check homework and give personal feedback. A video cannot tell you about your own mistakes.

Also, teachers motivate students. Many students, especially children, need someone to guide them and check their progress. Without a teacher, it is easy to stop studying.

Finally, school is not only about learning information. It also teaches students to communicate and work with other people.

In conclusion, online videos are a great extra tool, but they cannot replace good teachers. The best learning happens when students use both.$zp$, 188),
($zp$q55-can-online-videos-replace-teachers$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Online video lessons have undoubtedly changed the way people learn, but I am convinced that they will complement teachers rather than replace them.

The appeal of video learning is easy to understand. High-quality lessons on almost any subject are available for free, and students can pause, rewind and revisit difficult explanations as often as they need. I relied heavily on such videos when preparing for my own English exams, and they were invaluable.

However, a video is fundamentally a one-way form of communication. It cannot notice when a student looks confused, answer a follow-up question or identify the particular mistakes an individual keeps making. Good teachers adapt their explanations to the person in front of them, which no pre-recorded lesson can do.

Teachers also play a role that goes far beyond delivering information. They motivate students who are struggling, hold them accountable and help them develop social skills through discussion and group work. For younger learners especially, this human guidance is essential.

In my view, the future lies in combining the two. Teachers who use online videos to introduce topics can spend more class time on discussion, practice and personal feedback, which is exactly where their skills matter most.$zp$, 199),
($zp$q56-do-top-athletes-earn-too-much$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, top athletes do earn too much money compared with people who do very important jobs, but I understand why this happens.

On the one hand, it seems unfair. Doctors, nurses and teachers help people every day. They save lives and educate children, but their salaries are often very low. At the same time, some footballers earn more in one week than a teacher earns in ten years. I do not think kicking a ball is more important than saving a life.

On the other hand, top athletes are very talented and work extremely hard for many years. Their careers are also short, usually only ten or fifteen years, and they can lose everything because of one injury. Also, their high salaries come from millions of fans who buy tickets, shirts and TV subscriptions. Clubs pay them a lot because they bring a lot of money.

So I think the problem is not that athletes earn too much, but that important workers earn too little. Governments should increase the salaries of nurses and teachers.

In conclusion, athletes' salaries may seem unfair, but they are a result of the market.$zp$, 191),
($zp$q56-do-top-athletes-earn-too-much$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$At first glance, the contrast between the salaries of elite footballers and those of nurses seems almost absurd. However, I would argue that the real problem lies less in what athletes earn than in how little we pay those who keep society running.

There is no doubt that the gap raises moral questions. A nurse who works night shifts caring for patients contributes far more to society than any striker, yet may earn in a lifetime what a top player earns in a few weeks.

Yet athletes' salaries are not decided by moral value but by the market. Elite players generate enormous revenues through ticket sales, broadcasting rights and merchandise, and clubs pay them accordingly. Their talent is also extremely rare, and their careers are short and constantly at risk from injury.

Rather than resenting athletes, I believe we should focus on raising the pay and status of essential workers such as nurses and teachers. That is a matter of government priorities and public funding, not football.

In short, top athletes may earn more than they deserve morally, but the more urgent injustice is how poorly we reward those whose work matters most.$zp$, 193),
($zp$q57-should-young-children-have-smartphones$zp$, $zp$2$zp$, $zp$b$zp$, $zp$In my opinion, children under twelve should not have smartphones. A simple phone for calls is enough.

The main reason is that smartphones can be harmful for young children. Many children spend hours watching videos and playing games instead of playing outside, reading or talking to their families. This can affect their sleep, their eyes and their school results. For example, my nephew got a smartphone when he was eight, and now he gets angry when his parents take it away.

Secondly, the internet can be dangerous. Young children may see violent or unsuitable content, or talk to strangers online. They are too young to understand these dangers.

However, I understand why parents want their children to have a phone. They want to call their children and know where they are, especially when children go to school alone.

That is why I think a simple phone, which can only make calls and send messages, is the best solution for young children. When they become teenagers, parents can give them a smartphone with clear rules and time limits.

In conclusion, childhood is short, and children should spend it playing and learning, not staring at screens.$zp$, 194),
($zp$q57-should-young-children-have-smartphones$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$While I fully understand why parents want to stay in contact with their children, I believe that giving a smartphone to a child under twelve is generally a mistake.

The main concern is the effect on development. Smartphones are designed to capture attention, and young children have very little ability to regulate their own screen time. Hours spent on videos and games can easily replace physical play, reading and face-to-face conversation, all of which are essential at this age. Many teachers also report that children with smartphones find it harder to concentrate in class.

There are safety risks too. Even with parental controls, children can be exposed to inappropriate content or contacted by strangers, and they are rarely mature enough to recognise the danger.

The desire for safety is, however, entirely legitimate. Parents naturally want to know that their child has arrived at school or can call for help. Fortunately, this need can be met with a basic phone that only makes calls and sends messages.

A smartphone could then be introduced in early adolescence, together with clear rules and open conversation about its use. In this way, children stay safe without losing the freedom of a screen-free childhood.$zp$, 199),
($zp$q58-why-are-hobbies-important$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Too busy for a hobby?

Many people tell me they have no time for hobbies. I understand them, but I believe that hobbies are important, especially when life is busy.

Firstly, hobbies help us relax and reduce stress. When we do something we enjoy, we forget about our problems for a while. For example, I play the dutar for thirty minutes every evening. After a long day at university, it helps me feel calm and happy.

Secondly, hobbies help us develop new skills. Someone who likes photography learns about light and design, and someone who plays football learns teamwork. Sometimes a hobby can even become a job in the future.

Thirdly, hobbies help us meet people with similar interests. Joining a chess club, a choir or a running group is a great way to make new friends.

Of course, when people work or study a lot, it is difficult to find time. But a hobby does not need many hours. Even fifteen or twenty minutes a day can make a big difference.

In conclusion, hobbies are not a waste of time. They make our lives healthier, happier and more interesting.$zp$, 190),
($zp$q58-why-are-hobbies-important$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why your hobby is not a luxury

When life becomes busy, hobbies are usually the first thing to go. I would argue, however, that this is precisely when we need them most.

The most important benefit is mental. Absorbing activities, whether painting, playing an instrument or gardening, give the mind a genuine break from the pressures of work or study. In my own case, half an hour playing the dutar each evening does more to clear my head than any amount of scrolling through my phone.

Hobbies also allow us to grow in ways that our jobs often do not. They encourage curiosity, creativity and a willingness to be a beginner again, which can be surprisingly refreshing for adults. Occasionally, a hobby even develops into a new career.

There is a social dimension as well. Clubs, teams and classes bring together people who might never otherwise meet, creating friendships based on shared interests rather than obligation.

Admittedly, finding time can be difficult. Yet a hobby does not require hours each day; even twenty minutes can make a noticeable difference. Seen this way, a hobby is not a luxury but an investment in our wellbeing.$zp$, 194),
($zp$q59-many-friends-or-a-few-close-friends$zp$, $zp$2$zp$, $zp$b$zp$, $zp$For me, it is better to have a few close friends than a large group of friends.

The main reason is trust. Close friends know you very well, and you can tell them about your problems and secrets. When something bad happens, they are always there to help. For example, when my grandfather was ill last year, my two best friends visited me every day and helped me with my studies. I do not think I could get this support from people I hardly know.

Secondly, real friendship needs time. If you have many friends, you cannot spend enough time with all of them, so the friendships stay on the surface.

However, having many friends also has advantages. You can meet different people, learn new things and always have someone to go out with. It can also be useful for your career, because you know many people.

In my opinion, it is good to know many people, but we should not call all of them friends. Most people only need two or three close friends who really care about them.

In conclusion, the quality of friendship is more important than the number of friends.$zp$, 194),
($zp$q59-many-friends-or-a-few-close-friends$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$While there is something to be said for a wide social circle, I am firmly convinced that a few close friendships matter far more than a large number of casual ones.

The value of close friends lies in depth and trust. These are the people we can call at two in the morning, who know our weaknesses and remain loyal regardless. When my grandfather fell seriously ill last year, it was two old friends who quietly made sure I ate, slept and kept up with my studies. That kind of support simply cannot come from acquaintances.

Close friendship also takes time and effort, which are limited resources. Someone who tries to keep up with dozens of friends risks spreading themselves so thin that none of those relationships develop beyond a superficial level.

That said, a broad network has genuine advantages. Knowing many people exposes us to different perspectives and can open doors professionally. Extroverts, in particular, may find a large group energising.

Ideally, then, we can enjoy both: a wide circle of acquaintances for variety and opportunity, and a small core of friends for real support. If forced to choose, however, I would always choose depth over numbers.$zp$, 198),
($zp$q60-should-schools-teach-money-management$zp$, $zp$2$zp$, $zp$b$zp$, $zp$Money lessons at school?

I strongly believe that schools should teach young people how to manage money. It is one of the most useful skills for adult life.

Firstly, many young people make serious mistakes with money because nobody taught them. They spend all their salary in the first week, take loans they cannot pay back or buy expensive things they do not need. For example, my cousin took a bank loan to buy a new phone, and now he is paying it back with high interest.

Secondly, money lessons are practical. Students could learn how to make a monthly budget, how to save for the future and how banks and loans work. They could also learn about online scams, which are becoming more common.

Some people say that parents should teach their children about money. However, not all parents have good financial skills themselves, so school is the fairest place to learn.

In my opinion, schools could start with simple lessons for younger students, like saving pocket money, and teach more difficult topics, like loans and taxes, to older students.

In conclusion, financial education can help young people avoid problems and build a better future.$zp$, 196),
($zp$q60-should-schools-teach-money-management$zp$, $zp$2$zp$, $zp$c1$zp$, $zp$Why money should be on the timetable

It is remarkable that students can spend years studying algebra without ever learning to make a household budget. In my view, financial education should be a compulsory part of every school curriculum.

The consequences of financial ignorance can be serious and long-lasting. Young adults who do not understand interest rates may take out loans they cannot afford, while others fall into the habit of spending their entire income with nothing saved for emergencies. Online fraud and buy-now-pay-later schemes, which specifically target young people, make these skills more urgent than ever.

Practical lessons could cover budgeting, saving, the real cost of borrowing and how to recognise common scams. Such topics would also make mathematics feel more relevant to students' lives.

Some argue that this is the responsibility of parents. Ideally, perhaps, but many adults lack confidence with money themselves, so leaving it to families risks widening the gap between those who grow up with financial knowledge and those who do not.

Introducing simple concepts such as saving in primary school and more complex topics like credit and taxation later would ensure every young person leaves school prepared for the financial decisions ahead.$zp$, 198)
on conflict (task_id, part, level) do update set body = excluded.body, words = excluded.words;
commit;
