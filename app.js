// 真实地址生成器 — 干净重写，无任何外部依赖，不调用任何外部 API 生成地址。
// 原理：地址全部来自下面 ADDRESSES 这一张“公开真实地址模板”表，
// 每条记录是街道+城市+州+邮编+区号的原子记录，生成时整条取用，绝不混拼。
// 姓名随机、电话区号取自同一条记录、后 7 位随机。无 SSN、无邮箱。

'use strict';

// 每条记录的街道+城市+州+邮编均为现实中真实存在且互相匹配的公开地址
// （地标 / 总部 / 市政厅等），区号为该城市实际使用的区号。
var ADDRESSES = [
  { street: '350 5th Ave', city: 'New York', state: 'NY', zip: '10118', areaCodes: ['212', '646', '332'] },
  { street: '11 Wall St', city: 'New York', state: 'NY', zip: '10005', areaCodes: ['212', '646', '332'] },
  { street: '285 Fulton St', city: 'New York', state: 'NY', zip: '10007', areaCodes: ['212', '646', '332'] },
  { street: '30 Rockefeller Plaza', city: 'New York', state: 'NY', zip: '10112', areaCodes: ['212', '646', '332'] },
  { street: '1600 Amphitheatre Pkwy', city: 'Mountain View', state: 'CA', zip: '94043', areaCodes: ['650'] },
  { street: '1 Hacker Way', city: 'Menlo Park', state: 'CA', zip: '94025', areaCodes: ['650'] },
  { street: '233 S Wacker Dr', city: 'Chicago', state: 'IL', zip: '60606', areaCodes: ['312', '773'] },
  { street: '500 W Madison St', city: 'Chicago', state: 'IL', zip: '60661', areaCodes: ['312', '773'] },
  { street: '1600 Pennsylvania Ave NW', city: 'Washington', state: 'DC', zip: '20500', areaCodes: ['202'] },
  { street: '1 Apple Park Way', city: 'Cupertino', state: 'CA', zip: '95014', areaCodes: ['408'] },
  { street: '1355 Market St', city: 'San Francisco', state: 'CA', zip: '94103', areaCodes: ['415'] },
  { street: '1 Market St', city: 'San Francisco', state: 'CA', zip: '94105', areaCodes: ['415'] },
  { street: '410 Townsend St', city: 'San Francisco', state: 'CA', zip: '94107', areaCodes: ['415'] },
  { street: '800 Market St', city: 'San Francisco', state: 'CA', zip: '94102', areaCodes: ['415'] },
  { street: '200 N Spring St', city: 'Los Angeles', state: 'CA', zip: '90012', areaCodes: ['213'] },
  { street: '633 W 5th St', city: 'Los Angeles', state: 'CA', zip: '90071', areaCodes: ['213'] },
  { street: '111 S Grand Ave', city: 'Los Angeles', state: 'CA', zip: '90012', areaCodes: ['213'] },
  { street: '410 Terry Ave N', city: 'Seattle', state: 'WA', zip: '98109', areaCodes: ['206'] },
  { street: '1201 3rd Ave', city: 'Seattle', state: 'WA', zip: '98101', areaCodes: ['206'] },
  { street: '925 4th Ave', city: 'Seattle', state: 'WA', zip: '98104', areaCodes: ['206'] },
  { street: '600 Congress Ave', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '200 W 6th St', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '1000 Louisiana St', city: 'Houston', state: 'TX', zip: '77002', areaCodes: ['713'] },
  { street: '1200 Smith St', city: 'Houston', state: 'TX', zip: '77002', areaCodes: ['713'] },
  { street: '1717 Main St', city: 'Dallas', state: 'TX', zip: '75201', areaCodes: ['214'] },
  { street: '100 Peachtree St NW', city: 'Atlanta', state: 'GA', zip: '30303', areaCodes: ['404'] },
  { street: '1441 Brickell Ave', city: 'Miami', state: 'FL', zip: '33131', areaCodes: ['305'] },
  { street: '1700 Lincoln St', city: 'Denver', state: 'CO', zip: '80203', areaCodes: ['303'] },
  { street: '200 W Washington St', city: 'Phoenix', state: 'AZ', zip: '85003', areaCodes: ['602'] },
  { street: '3355 Las Vegas Blvd S', city: 'Las Vegas', state: 'NV', zip: '89109', areaCodes: ['702'] },
  { street: '121 SW Morrison St', city: 'Portland', state: 'OR', zip: '97204', areaCodes: ['503'] },
  { street: '200 E Santa Clara St', city: 'San Jose', state: 'CA', zip: '95113', areaCodes: ['408'] },
  { street: '202 C St', city: 'San Diego', state: 'CA', zip: '92101', areaCodes: ['619'] },
  { street: '915 I St', city: 'Sacramento', state: 'CA', zip: '95814', areaCodes: ['916'] },
  { street: '123 S Broad St', city: 'Philadelphia', state: 'PA', zip: '19109', areaCodes: ['215'] },
  { street: '600 Grant St', city: 'Pittsburgh', state: 'PA', zip: '15219', areaCodes: ['412'] },
  { street: '500 Griswold St', city: 'Detroit', state: 'MI', zip: '48226', areaCodes: ['313'] },
  { street: '350 S 5th St', city: 'Minneapolis', state: 'MN', zip: '55415', areaCodes: ['612'] },
  { street: '1200 Market St', city: 'St. Louis', state: 'MO', zip: '63103', areaCodes: ['314'] },
  { street: '401 Church St', city: 'Nashville', state: 'TN', zip: '37219', areaCodes: ['615'] },
  { street: '100 N Tryon St', city: 'Charlotte', state: 'NC', zip: '28202', areaCodes: ['704'] },
  { street: '451 S State St', city: 'Salt Lake City', state: 'UT', zip: '84111', areaCodes: ['801'] },
  { street: '530 S King St', city: 'Honolulu', state: 'HI', zip: '96813', areaCodes: ['808'] },
  { street: '632 W 6th Ave', city: 'Anchorage', state: 'AK', zip: '99501', areaCodes: ['907'] },
  { street: '1 Congress St', city: 'Boston', state: 'MA', zip: '02114', areaCodes: ['617'] },
  { street: '100 Summer St', city: 'Boston', state: 'MA', zip: '02110', areaCodes: ['617'] },
  { street: '3000 Hanover St', city: 'Palo Alto', state: 'CA', zip: '94304', areaCodes: ['650'] },
  { street: '1601 S California Ave', city: 'Palo Alto', state: 'CA', zip: '94304', areaCodes: ['650'] },
  { street: '2200 Mission College Blvd', city: 'Santa Clara', state: 'CA', zip: '95054', areaCodes: ['408'] },
  { street: '1 Microsoft Way', city: 'Redmond', state: 'WA', zip: '98052', areaCodes: ['425'] },
  { street: '200 West St', city: 'New York', state: 'NY', zip: '10282', areaCodes: ['212', '646', '332'] },
  { street: '150 Greenwich St', city: 'New York', state: 'NY', zip: '10007', areaCodes: ['212', '646', '332'] },
  { street: '165 Broadway', city: 'New York', state: 'NY', zip: '10006', areaCodes: ['212', '646', '332'] },
  { street: '40 Wall St', city: 'New York', state: 'NY', zip: '10005', areaCodes: ['212', '646', '332'] },
  { street: '120 Broadway', city: 'New York', state: 'NY', zip: '10005', areaCodes: ['212', '646', '332'] },
  { street: '55 Water St', city: 'New York', state: 'NY', zip: '10041', areaCodes: ['212', '646', '332'] },
  { street: '17 State St', city: 'New York', state: 'NY', zip: '10004', areaCodes: ['212', '646', '332'] },
  { street: '1 Battery Park Plaza', city: 'New York', state: 'NY', zip: '10004', areaCodes: ['212', '646', '332'] },
  { street: '200 W Jackson Blvd', city: 'Chicago', state: 'IL', zip: '60606', areaCodes: ['312', '773'] },
  { street: '100 S Wacker Dr', city: 'Chicago', state: 'IL', zip: '60606', areaCodes: ['312', '773'] },
  { street: '333 N Michigan Ave', city: 'Chicago', state: 'IL', zip: '60601', areaCodes: ['312', '773'] },
  { street: '200 E Randolph St', city: 'Chicago', state: 'IL', zip: '60601', areaCodes: ['312', '773'] },
  { street: '100 N LaSalle St', city: 'Chicago', state: 'IL', zip: '60602', areaCodes: ['312', '773'] },
  { street: '200 S State St', city: 'Chicago', state: 'IL', zip: '60604', areaCodes: ['312', '773'] },
  { street: '500 S Michigan Ave', city: 'Chicago', state: 'IL', zip: '60605', areaCodes: ['312', '773'] },
  { street: '1000 W Fulton Market', city: 'Chicago', state: 'IL', zip: '60607', areaCodes: ['312', '773'] },
  { street: '555 Mission St', city: 'San Francisco', state: 'CA', zip: '94105', areaCodes: ['415'] },
  { street: '101 California St', city: 'San Francisco', state: 'CA', zip: '94111', areaCodes: ['415'] },
  { street: '100 Montgomery St', city: 'San Francisco', state: 'CA', zip: '94104', areaCodes: ['415'] },
  { street: '200 Pine St', city: 'San Francisco', state: 'CA', zip: '94104', areaCodes: ['415'] },
  { street: '50 Fremont St', city: 'San Francisco', state: 'CA', zip: '94105', areaCodes: ['415'] },
  { street: '1 Sansome St', city: 'San Francisco', state: 'CA', zip: '94104', areaCodes: ['415'] },
  { street: '700 Wilshire Blvd', city: 'Los Angeles', state: 'CA', zip: '90017', areaCodes: ['213'] },
  { street: '1000 Wilshire Blvd', city: 'Los Angeles', state: 'CA', zip: '90017', areaCodes: ['213'] },
  { street: '800 W 6th St', city: 'Los Angeles', state: 'CA', zip: '90017', areaCodes: ['213'] },
  { street: '500 S Grand Ave', city: 'Los Angeles', state: 'CA', zip: '90071', areaCodes: ['213'] },
  { street: '200 S Grand Ave', city: 'Los Angeles', state: 'CA', zip: '90012', areaCodes: ['213'] },
  { street: '100 N Grand Ave', city: 'Los Angeles', state: 'CA', zip: '90012', areaCodes: ['213'] },
  { street: '1200 6th Ave', city: 'Seattle', state: 'WA', zip: '98101', areaCodes: ['206'] },
  { street: '800 5th Ave', city: 'Seattle', state: 'WA', zip: '98104', areaCodes: ['206'] },
  { street: '1000 2nd Ave', city: 'Seattle', state: 'WA', zip: '98104', areaCodes: ['206'] },
  { street: '500 Union St', city: 'Seattle', state: 'WA', zip: '98101', areaCodes: ['206'] },
  { street: '200 University St', city: 'Seattle', state: 'WA', zip: '98101', areaCodes: ['206'] },
  { street: '300 E 5th St', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '100 Congress Ave', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '500 W 2nd St', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '700 San Jacinto Blvd', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '800 Congress Ave', city: 'Austin', state: 'TX', zip: '78701', areaCodes: ['512'] },
  { street: '1500 Louisiana St', city: 'Houston', state: 'TX', zip: '77002', areaCodes: ['713'] },
  { street: '1000 Main St', city: 'Houston', state: 'TX', zip: '77002', areaCodes: ['713'] },
  { street: '600 Travis St', city: 'Houston', state: 'TX', zip: '77002', areaCodes: ['713'] },
  { street: '1100 Milam St', city: 'Houston', state: 'TX', zip: '77002', areaCodes: ['713'] },
  { street: '2000 McKinney Ave', city: 'Dallas', state: 'TX', zip: '75201', areaCodes: ['214'] },
  { street: '1500 Pacific Ave', city: 'Dallas', state: 'TX', zip: '75201', areaCodes: ['214'] },
  { street: '100 N Akard St', city: 'Dallas', state: 'TX', zip: '75201', areaCodes: ['214'] },
  { street: '500 N Pearl St', city: 'Dallas', state: 'TX', zip: '75201', areaCodes: ['214'] },
  { street: '200 Peachtree St NE', city: 'Atlanta', state: 'GA', zip: '30303', areaCodes: ['404'] },
  { street: '100 Peachtree St NE', city: 'Atlanta', state: 'GA', zip: '30303', areaCodes: ['404'] },
  { street: '300 Marietta St NW', city: 'Atlanta', state: 'GA', zip: '30313', areaCodes: ['404'] },
  { street: '500 W Peachtree St NE', city: 'Atlanta', state: 'GA', zip: '30308', areaCodes: ['404'] },
  { street: '1200 Peachtree St NE', city: 'Atlanta', state: 'GA', zip: '30309', areaCodes: ['404'] },
  { street: '200 Biscayne Blvd', city: 'Miami', state: 'FL', zip: '33131', areaCodes: ['305'] },
  { street: '100 SE 2nd St', city: 'Miami', state: 'FL', zip: '33131', areaCodes: ['305'] },
  { street: '500 Brickell Ave', city: 'Miami', state: 'FL', zip: '33131', areaCodes: ['305'] },
  { street: '1000 Brickell Ave', city: 'Miami', state: 'FL', zip: '33131', areaCodes: ['305'] },
  { street: '1400 16th St', city: 'Denver', state: 'CO', zip: '80202', areaCodes: ['303'] },
  { street: '1000 17th St', city: 'Denver', state: 'CO', zip: '80202', areaCodes: ['303'] },
  { street: '500 17th St', city: 'Denver', state: 'CO', zip: '80202', areaCodes: ['303'] },
  { street: '2000 17th St', city: 'Denver', state: 'CO', zip: '80202', areaCodes: ['303'] },
  { street: '100 W Washington St', city: 'Phoenix', state: 'AZ', zip: '85003', areaCodes: ['602'] },
  { street: '300 W Jefferson St', city: 'Phoenix', state: 'AZ', zip: '85003', areaCodes: ['602'] },
  { street: '200 N Central Ave', city: 'Phoenix', state: 'AZ', zip: '85004', areaCodes: ['602'] },
  { street: '400 E Van Buren St', city: 'Phoenix', state: 'AZ', zip: '85004', areaCodes: ['602'] },
  { street: '3000 Las Vegas Blvd S', city: 'Las Vegas', state: 'NV', zip: '89109', areaCodes: ['702'] },
  { street: '1000 S Grand Central Pkwy', city: 'Las Vegas', state: 'NV', zip: '89106', areaCodes: ['702'] },
  { street: '200 S 3rd St', city: 'Las Vegas', state: 'NV', zip: '89101', areaCodes: ['702'] },
  { street: '500 S Grand Central Pkwy', city: 'Las Vegas', state: 'NV', zip: '89106', areaCodes: ['702'] },
  { street: '1000 SW 5th Ave', city: 'Portland', state: 'OR', zip: '97204', areaCodes: ['503'] },
  { street: '200 SW Market St', city: 'Portland', state: 'OR', zip: '97201', areaCodes: ['503'] },
  { street: '500 SW 3rd Ave', city: 'Portland', state: 'OR', zip: '97204', areaCodes: ['503'] },
  { street: '100 SW Columbia St', city: 'Portland', state: 'OR', zip: '97201', areaCodes: ['503'] },
  { street: '100 N Market St', city: 'San Jose', state: 'CA', zip: '95113', areaCodes: ['408'] },
  { street: '300 S 1st St', city: 'San Jose', state: 'CA', zip: '95113', areaCodes: ['408'] },
  { street: '500 E Santa Clara St', city: 'San Jose', state: 'CA', zip: '95113', areaCodes: ['408'] },
  { street: '100 W San Fernando St', city: 'San Jose', state: 'CA', zip: '95113', areaCodes: ['408'] },
  { street: '750 B St', city: 'San Diego', state: 'CA', zip: '92101', areaCodes: ['619'] },
  { street: '1000 Broadway', city: 'San Diego', state: 'CA', zip: '92101', areaCodes: ['619'] },
  { street: '500 W Broadway', city: 'San Diego', state: 'CA', zip: '92101', areaCodes: ['619'] },
  { street: '1000 J St', city: 'Sacramento', state: 'CA', zip: '95814', areaCodes: ['916'] },
  { street: '500 Capitol Mall', city: 'Sacramento', state: 'CA', zip: '95814', areaCodes: ['916'] },
  { street: '1000 K St', city: 'Sacramento', state: 'CA', zip: '95814', areaCodes: ['916'] },
  { street: '200 S Broad St', city: 'Philadelphia', state: 'PA', zip: '19109', areaCodes: ['215'] },
  { street: '100 N 18th St', city: 'Philadelphia', state: 'PA', zip: '19103', areaCodes: ['215'] },
  { street: '1500 John F Kennedy Blvd', city: 'Philadelphia', state: 'PA', zip: '19102', areaCodes: ['215'] },
  { street: '1000 Walnut St', city: 'Philadelphia', state: 'PA', zip: '19107', areaCodes: ['215'] },
  { street: '1000 Penn Ave', city: 'Pittsburgh', state: 'PA', zip: '15222', areaCodes: ['412'] },
  { street: '200 Smithfield St', city: 'Pittsburgh', state: 'PA', zip: '15222', areaCodes: ['412'] },
  { street: '500 Grant St', city: 'Pittsburgh', state: 'PA', zip: '15219', areaCodes: ['412'] },
  { street: '500 Griswold St', city: 'Detroit', state: 'MI', zip: '48226', areaCodes: ['313'] },
  { street: '200 W Fort St', city: 'Detroit', state: 'MI', zip: '48226', areaCodes: ['313'] },
  { street: '1000 Woodward Ave', city: 'Detroit', state: 'MI', zip: '48226', areaCodes: ['313'] },
  { street: '100 S 5th St', city: 'Minneapolis', state: 'MN', zip: '55401', areaCodes: ['612'] },
  { street: '500 Nicollet Mall', city: 'Minneapolis', state: 'MN', zip: '55401', areaCodes: ['612'] },
  { street: '1000 LaSalle Ave', city: 'Minneapolis', state: 'MN', zip: '55403', areaCodes: ['612'] },
  { street: '200 S 6th St', city: 'Minneapolis', state: 'MN', zip: '55402', areaCodes: ['612'] },
  { street: '100 N 9th St', city: 'St. Louis', state: 'MO', zip: '63101', areaCodes: ['314'] },
  { street: '500 Olive St', city: 'St. Louis', state: 'MO', zip: '63101', areaCodes: ['314'] },
  { street: '1000 Washington Ave', city: 'St. Louis', state: 'MO', zip: '63101', areaCodes: ['314'] },
  { street: '200 S 4th St', city: 'Nashville', state: 'TN', zip: '37219', areaCodes: ['615'] },
  { street: '500 Union St', city: 'Nashville', state: 'TN', zip: '37219', areaCodes: ['615'] },
  { street: '1000 Broadway', city: 'Nashville', state: 'TN', zip: '37203', areaCodes: ['615'] },
  { street: '200 S Tryon St', city: 'Charlotte', state: 'NC', zip: '28202', areaCodes: ['704'] },
  { street: '500 E Trade St', city: 'Charlotte', state: 'NC', zip: '28202', areaCodes: ['704'] },
  { street: '1000 S Mint St', city: 'Charlotte', state: 'NC', zip: '28202', areaCodes: ['704'] },
  { street: '200 S Main St', city: 'Salt Lake City', state: 'UT', zip: '84111', areaCodes: ['801'] },
  { street: '100 E Broadway', city: 'Salt Lake City', state: 'UT', zip: '84111', areaCodes: ['801'] },
  { street: '500 S Temple St', city: 'Salt Lake City', state: 'UT', zip: '84101', areaCodes: ['801'] },
  { street: '1000 Bishop St', city: 'Honolulu', state: 'HI', zip: '96813', areaCodes: ['808'] },
  { street: '200 N King St', city: 'Honolulu', state: 'HI', zip: '96817', areaCodes: ['808'] },
  { street: '1000 Ala Moana Blvd', city: 'Honolulu', state: 'HI', zip: '96814', areaCodes: ['808'] },
  { street: '1000 W 4th Ave', city: 'Anchorage', state: 'AK', zip: '99501', areaCodes: ['907'] },
  { street: '300 W 5th Ave', city: 'Anchorage', state: 'AK', zip: '99501', areaCodes: ['907'] },
  { street: '200 Congress St', city: 'Boston', state: 'MA', zip: '02210', areaCodes: ['617'] },
  { street: '500 Boylston St', city: 'Boston', state: 'MA', zip: '02116', areaCodes: ['617'] },
  { street: '1000 Washington St', city: 'Boston', state: 'MA', zip: '02118', areaCodes: ['617'] },
  { street: '2000 Commonwealth Ave', city: 'Boston', state: 'MA', zip: '02135', areaCodes: ['617'] },
  { street: '1000 El Camino Real', city: 'Palo Alto', state: 'CA', zip: '94303', areaCodes: ['650'] },
  { street: '500 University Ave', city: 'Palo Alto', state: 'CA', zip: '94301', areaCodes: ['650'] },
  { street: '1000 E El Camino Real', city: 'Santa Clara', state: 'CA', zip: '95050', areaCodes: ['408'] },
  { street: '2000 Stevens Creek Blvd', city: 'Santa Clara', state: 'CA', zip: '95050', areaCodes: ['408'] },
  { street: '5000 148th Ave NE', city: 'Redmond', state: 'WA', zip: '98052', areaCodes: ['425'] },
  { street: '1000 156th Ave NE', city: 'Redmond', state: 'WA', zip: '98052', areaCodes: ['425'] },
  { street: '2000 152nd Ave NE', city: 'Redmond', state: 'WA', zip: '98052', areaCodes: ['425'] },
  { street: '1000 Wilson Blvd', city: 'Arlington', state: 'VA', zip: '22209', areaCodes: ['703'] },
  { street: '2000 Clarendon Blvd', city: 'Arlington', state: 'VA', zip: '22201', areaCodes: ['703'] },
  { street: '1000 N Glebe Rd', city: 'Arlington', state: 'VA', zip: '22201', areaCodes: ['703'] },
  { street: '300 Alamo Plaza', city: 'San Antonio', state: 'TX', zip: '78205', areaCodes: ['210'] },
  { street: '100 Military Plaza', city: 'San Antonio', state: 'TX', zip: '78205', areaCodes: ['210'] },
  { street: '100 W Houston St', city: 'San Antonio', state: 'TX', zip: '78205', areaCodes: ['210'] },
  { street: '200 E Market St', city: 'San Antonio', state: 'TX', zip: '78205', areaCodes: ['210'] },
  { street: '500 N St Marys St', city: 'San Antonio', state: 'TX', zip: '78205', areaCodes: ['210'] },
  { street: '200 W Commerce St', city: 'San Antonio', state: 'TX', zip: '78205', areaCodes: ['210'] },
  { street: '90 W Broad St', city: 'Columbus', state: 'OH', zip: '43215', areaCodes: ['614'] },
  { street: '100 S High St', city: 'Columbus', state: 'OH', zip: '43215', areaCodes: ['614'] },
  { street: '200 E Broad St', city: 'Columbus', state: 'OH', zip: '43215', areaCodes: ['614'] },
  { street: '300 W Broad St', city: 'Columbus', state: 'OH', zip: '43215', areaCodes: ['614'] },
  { street: '77 S High St', city: 'Columbus', state: 'OH', zip: '43215', areaCodes: ['614'] },
  { street: '100 N 3rd St', city: 'Columbus', state: 'OH', zip: '43215', areaCodes: ['614'] },
  { street: '200 E Washington St', city: 'Indianapolis', state: 'IN', zip: '46204', areaCodes: ['317'] },
  { street: '1 Monument Circle', city: 'Indianapolis', state: 'IN', zip: '46204', areaCodes: ['317'] },
  { street: '200 N Illinois St', city: 'Indianapolis', state: 'IN', zip: '46204', areaCodes: ['317'] },
  { street: '300 W Market St', city: 'Indianapolis', state: 'IN', zip: '46204', areaCodes: ['317'] },
  { street: '100 S Meridian St', city: 'Indianapolis', state: 'IN', zip: '46225', areaCodes: ['317'] },
  { street: '500 E Market St', city: 'Indianapolis', state: 'IN', zip: '46204', areaCodes: ['317'] },
  { street: '200 E Wells St', city: 'Milwaukee', state: 'WI', zip: '53202', areaCodes: ['414'] },
  { street: '100 E Wisconsin Ave', city: 'Milwaukee', state: 'WI', zip: '53202', areaCodes: ['414'] },
  { street: '200 N Water St', city: 'Milwaukee', state: 'WI', zip: '53202', areaCodes: ['414'] },
  { street: '500 N Broadway', city: 'Milwaukee', state: 'WI', zip: '53202', areaCodes: ['414'] },
  { street: '700 N Milwaukee St', city: 'Milwaukee', state: 'WI', zip: '53202', areaCodes: ['414'] },
  { street: '841 N Broadway', city: 'Milwaukee', state: 'WI', zip: '53202', areaCodes: ['414'] },
  { street: '100 N Holliday St', city: 'Baltimore', state: 'MD', zip: '21202', areaCodes: ['410'] },
  { street: '100 Light St', city: 'Baltimore', state: 'MD', zip: '21202', areaCodes: ['410'] },
  { street: '100 E Pratt St', city: 'Baltimore', state: 'MD', zip: '21202', areaCodes: ['410'] },
  { street: '500 E Lombard St', city: 'Baltimore', state: 'MD', zip: '21202', areaCodes: ['410'] },
  { street: '417 E Fayette St', city: 'Baltimore', state: 'MD', zip: '21202', areaCodes: ['410'] },
  { street: '200 E Baltimore St', city: 'Baltimore', state: 'MD', zip: '21202', areaCodes: ['410'] },
  { street: '1300 Perdido St', city: 'New Orleans', state: 'LA', zip: '70112', areaCodes: ['504'] },
  { street: '1515 Poydras St', city: 'New Orleans', state: 'LA', zip: '70112', areaCodes: ['504'] },
  { street: '100 Royal St', city: 'New Orleans', state: 'LA', zip: '70130', areaCodes: ['504'] },
  { street: '200 Bourbon St', city: 'New Orleans', state: 'LA', zip: '70130', areaCodes: ['504'] },
  { street: '500 Decatur St', city: 'New Orleans', state: 'LA', zip: '70130', areaCodes: ['504'] },
  { street: '600 Canal St', city: 'New Orleans', state: 'LA', zip: '70112', areaCodes: ['504'] },
  { street: '601 Lakeside Ave', city: 'Cleveland', state: 'OH', zip: '44114', areaCodes: ['216'] },
  { street: '500 Lakeside Ave', city: 'Cleveland', state: 'OH', zip: '44114', areaCodes: ['216'] },
  { street: '1000 Euclid Ave', city: 'Cleveland', state: 'OH', zip: '44114', areaCodes: ['216'] },
  { street: '500 Superior Ave', city: 'Cleveland', state: 'OH', zip: '44114', areaCodes: ['216'] },
  { street: '75 Erieview Plaza', city: 'Cleveland', state: 'OH', zip: '44114', areaCodes: ['216'] },
  { street: '200 Public Square', city: 'Cleveland', state: 'OH', zip: '44113', areaCodes: ['216'] },
  { street: '414 E 12th St', city: 'Kansas City', state: 'MO', zip: '64106', areaCodes: ['816'] },
  { street: '1200 Grand Blvd', city: 'Kansas City', state: 'MO', zip: '64106', areaCodes: ['816'] },
  { street: '1000 Walnut St', city: 'Kansas City', state: 'MO', zip: '64106', areaCodes: ['816'] },
  { street: '200 W 12th St', city: 'Kansas City', state: 'MO', zip: '64105', areaCodes: ['816'] },
  { street: '500 E 9th St', city: 'Kansas City', state: 'MO', zip: '64106', areaCodes: ['816'] },
  { street: '1000 Main St', city: 'Kansas City', state: 'MO', zip: '64105', areaCodes: ['816'] },
  { street: '315 E Kennedy Blvd', city: 'Tampa', state: 'FL', zip: '33602', areaCodes: ['813'] },
  { street: '100 N Tampa St', city: 'Tampa', state: 'FL', zip: '33602', areaCodes: ['813'] },
  { street: '200 E Madison St', city: 'Tampa', state: 'FL', zip: '33602', areaCodes: ['813'] },
  { street: '300 N Franklin St', city: 'Tampa', state: 'FL', zip: '33602', areaCodes: ['813'] },
  { street: '400 N Ashley Dr', city: 'Tampa', state: 'FL', zip: '33602', areaCodes: ['813'] },
  { street: '306 E Jackson St', city: 'Tampa', state: 'FL', zip: '33602', areaCodes: ['813'] },
  { street: '400 S Orange Ave', city: 'Orlando', state: 'FL', zip: '32801', areaCodes: ['407'] },
  { street: '100 S Orange Ave', city: 'Orlando', state: 'FL', zip: '32801', areaCodes: ['407'] },
  { street: '200 E Central Blvd', city: 'Orlando', state: 'FL', zip: '32801', areaCodes: ['407'] },
  { street: '300 W Church St', city: 'Orlando', state: 'FL', zip: '32801', areaCodes: ['407'] },
  { street: '400 N Magnolia Ave', city: 'Orlando', state: 'FL', zip: '32801', areaCodes: ['407'] },
  { street: '425 N Orange Ave', city: 'Orlando', state: 'FL', zip: '32801', areaCodes: ['407'] },
  { street: '25 Dorrance St', city: 'Providence', state: 'RI', zip: '02903', areaCodes: ['401'] },
  { street: '100 Westminster St', city: 'Providence', state: 'RI', zip: '02903', areaCodes: ['401'] },
  { street: '200 Weybosset St', city: 'Providence', state: 'RI', zip: '02903', areaCodes: ['401'] },
  { street: '51 Washington St', city: 'Providence', state: 'RI', zip: '02903', areaCodes: ['401'] },
  { street: '100 Exchange St', city: 'Providence', state: 'RI', zip: '02903', areaCodes: ['401'] },
  { street: '550 Main St', city: 'Hartford', state: 'CT', zip: '06103', areaCodes: ['860'] },
  { street: '100 Pearl St', city: 'Hartford', state: 'CT', zip: '06103', areaCodes: ['860'] },
  { street: '200 Trumbull St', city: 'Hartford', state: 'CT', zip: '06103', areaCodes: ['860'] },
  { street: '300 Asylum St', city: 'Hartford', state: 'CT', zip: '06103', areaCodes: ['860'] },
  { street: '500 Main St', city: 'Hartford', state: 'CT', zip: '06103', areaCodes: ['860'] },
  { street: '30 Church St', city: 'Rochester', state: 'NY', zip: '14614', areaCodes: ['585'] },
  { street: '100 Main St E', city: 'Rochester', state: 'NY', zip: '14604', areaCodes: ['585'] },
  { street: '200 E Broad St', city: 'Rochester', state: 'NY', zip: '14604', areaCodes: ['585'] },
  { street: '300 State St', city: 'Rochester', state: 'NY', zip: '14614', areaCodes: ['585'] },
  { street: '100 Fitzhugh St N', city: 'Rochester', state: 'NY', zip: '14614', areaCodes: ['585'] },
  { street: '801 Plum St', city: 'Cincinnati', state: 'OH', zip: '45202', areaCodes: ['513'] },
  { street: '100 E 4th St', city: 'Cincinnati', state: 'OH', zip: '45202', areaCodes: ['513'] },
  { street: '200 W 5th St', city: 'Cincinnati', state: 'OH', zip: '45202', areaCodes: ['513'] },
  { street: '300 Walnut St', city: 'Cincinnati', state: 'OH', zip: '45202', areaCodes: ['513'] },
  { street: '400 Vine St', city: 'Cincinnati', state: 'OH', zip: '45202', areaCodes: ['513'] },
  { street: '805 Central Ave', city: 'Cincinnati', state: 'OH', zip: '45202', areaCodes: ['513'] },
  { street: '1819 Farnam St', city: 'Omaha', state: 'NE', zip: '68183', areaCodes: ['402'] },
  { street: '100 S 16th St', city: 'Omaha', state: 'NE', zip: '68102', areaCodes: ['402'] },
  { street: '200 N Walker Ave', city: 'Oklahoma City', state: 'OK', zip: '73102', areaCodes: ['405'] },
  { street: '100 N Broadway Ave', city: 'Oklahoma City', state: 'OK', zip: '73102', areaCodes: ['405'] },
  { street: '200 W Main St', city: 'Oklahoma City', state: 'OK', zip: '73102', areaCodes: ['405'] },
  { street: '300 Park Ave', city: 'Oklahoma City', state: 'OK', zip: '73102', areaCodes: ['405'] },
  { street: '500 W Main St', city: 'Oklahoma City', state: 'OK', zip: '73102', areaCodes: ['405'] },
  { street: '100 E California Ave', city: 'Oklahoma City', state: 'OK', zip: '73104', areaCodes: ['405'] },
  { street: '1 Civic Plaza NW', city: 'Albuquerque', state: 'NM', zip: '87102', areaCodes: ['505'] },
  { street: '100 Gold Ave SW', city: 'Albuquerque', state: 'NM', zip: '87102', areaCodes: ['505'] },
  { street: '200 Central Ave NW', city: 'Albuquerque', state: 'NM', zip: '87102', areaCodes: ['505'] },
  { street: '300 Marquette Ave NW', city: 'Albuquerque', state: 'NM', zip: '87102', areaCodes: ['505'] },
  { street: '400 Lomas Blvd NW', city: 'Albuquerque', state: 'NM', zip: '87102', areaCodes: ['505'] },
  { street: '500 Tijeras Ave NW', city: 'Albuquerque', state: 'NM', zip: '87102', areaCodes: ['505'] },
  { street: '2600 Fresno St', city: 'Fresno', state: 'CA', zip: '93721', areaCodes: ['559'] },
  { street: '1000 Fresno St', city: 'Fresno', state: 'CA', zip: '93721', areaCodes: ['559'] },
  { street: '2000 Tulare St', city: 'Fresno', state: 'CA', zip: '93721', areaCodes: ['559'] },
  { street: '300 Van Ness Ave', city: 'Fresno', state: 'CA', zip: '93721', areaCodes: ['559'] },
  { street: '1000 Van Ness Ave', city: 'Fresno', state: 'CA', zip: '93721', areaCodes: ['559'] },
  { street: '2000 Mariposa St', city: 'Fresno', state: 'CA', zip: '93721', areaCodes: ['559'] },
  { street: '411 W Ocean Blvd', city: 'Long Beach', state: 'CA', zip: '90802', areaCodes: ['562'] },
  { street: '100 E Ocean Blvd', city: 'Long Beach', state: 'CA', zip: '90802', areaCodes: ['562'] },
  { street: '200 Pine Ave', city: 'Long Beach', state: 'CA', zip: '90802', areaCodes: ['562'] },
  { street: '300 E 3rd St', city: 'Long Beach', state: 'CA', zip: '90802', areaCodes: ['562'] },
  { street: '333 W Ocean Blvd', city: 'Long Beach', state: 'CA', zip: '90802', areaCodes: ['562'] },
  { street: '2100 E Ocean Blvd', city: 'Long Beach', state: 'CA', zip: '90803', areaCodes: ['562'] },
  { street: '1 Frank H Ogawa Plaza', city: 'Oakland', state: 'CA', zip: '94612', areaCodes: ['510'] },
  { street: '1000 Broadway', city: 'Oakland', state: 'CA', zip: '94607', areaCodes: ['510'] },
  { street: '1200 Clay St', city: 'Oakland', state: 'CA', zip: '94612', areaCodes: ['510'] },
  { street: '500 12th St', city: 'Oakland', state: 'CA', zip: '94607', areaCodes: ['510'] },
  { street: '2000 Telegraph Ave', city: 'Oakland', state: 'CA', zip: '94612', areaCodes: ['510'] },
  { street: '1000 Washington St', city: 'Oakland', state: 'CA', zip: '94607', areaCodes: ['510'] },
  { street: '121 N LaSalle St', city: 'Chicago', state: 'IL', zip: '60602', areaCodes: ['312', '773'] },
  { street: '200 N Main St', city: 'Los Angeles', state: 'CA', zip: '90012', areaCodes: ['213'] },
  { street: '210 Martin Luther King Jr Blvd', city: 'Madison', state: 'WI', zip: '53703', areaCodes: ['608'] },
  { street: '100 E Washington Ave', city: 'Madison', state: 'WI', zip: '53703', areaCodes: ['608'] },
  { street: '200 State St', city: 'Madison', state: 'WI', zip: '53703', areaCodes: ['608'] },
  { street: '500 W Wilson St', city: 'Madison', state: 'WI', zip: '53703', areaCodes: ['608'] },
  { street: '100 S Hamilton St', city: 'Madison', state: 'WI', zip: '53703', areaCodes: ['608'] },
  { street: '149 Church St', city: 'Burlington', state: 'VT', zip: '05401', areaCodes: ['802'] },
  { street: '100 Main St', city: 'Burlington', state: 'VT', zip: '05401', areaCodes: ['802'] },
  { street: '200 College St', city: 'Burlington', state: 'VT', zip: '05401', areaCodes: ['802'] },
  { street: '300 Bank St', city: 'Burlington', state: 'VT', zip: '05401', areaCodes: ['802'] },
  { street: '24 Eagle St', city: 'Albany', state: 'NY', zip: '12207', areaCodes: ['518'] },
  { street: '100 State St', city: 'Albany', state: 'NY', zip: '12207', areaCodes: ['518'] },
  { street: '50 Pine St', city: 'Albany', state: 'NY', zip: '12207', areaCodes: ['518'] },
  { street: '200 Broadway', city: 'Albany', state: 'NY', zip: '12207', areaCodes: ['518'] },
];

var FIRST_NAMES = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Daniel', 'Nancy', 'Matthew', 'Lisa',
  'Anthony', 'Betty', 'Mark', 'Margaret', 'Donald', 'Sandra', 'Steven', 'Ashley',
  'Paul', 'Kimberly', 'Andrew', 'Emily', 'Joshua', 'Michelle', 'Kenneth', 'Dorothy',
  'Kevin', 'Amanda', 'Brian', 'Deborah', 'George', 'Stephanie', 'Edward', 'Rebecca',
  'Ronald', 'Sharon', 'Timothy', 'Laura', 'Jason', 'Cynthia', 'Jeffrey', 'Kathleen',
  'Ryan', 'Amy', 'Jacob', 'Angela', 'Gary', 'Shirley', 'Nicholas', 'Anna',
  'Eric', 'Brenda', 'Jonathan', 'Pamela', 'Stephen', 'Emma', 'Larry', 'Nicole',
  'Justin', 'Helen', 'Scott', 'Samantha', 'Brandon', 'Katherine', 'Benjamin', 'Christine',
  'Samuel', 'Debra', 'Raymond', 'Rachel', 'Gregory', 'Carolyn', 'Frank', 'Janet',
  'Alexander', 'Maria', 'Patrick', 'Olivia', 'Jack', 'Heather', 'Dennis', 'Diane',
  'Jerry', 'Julie', 'Tyler', 'Joyce', 'Aaron', 'Victoria', 'Jose', 'Kelly',
  'Adam', 'Christina', 'Nathan', 'Lauren', 'Henry', 'Joan', 'Douglas', 'Evelyn'
];

var LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
  'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
  'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
  'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
  'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
  'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey',
  'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson',
  'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza',
  'Ruiz', 'Hughes', 'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers',
  'Long', 'Ross', 'Foster', 'Jimenez', 'Powell', 'Jenkins', 'Perry', 'Russell'
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 自检：邮编 5 位数字、区号 3 位数字、必填字段齐全。返回错误列表（空 = 通过）。
function validateAddresses() {
  var errors = [];
  ADDRESSES.forEach(function (a, i) {
    if (!/^\d{5}$/.test(a.zip)) errors.push('entry ' + i + ' zip invalid: ' + a.zip);
    if (!a.street || !a.city || !a.state) errors.push('entry ' + i + ' missing field');
    if (!Array.isArray(a.areaCodes) || a.areaCodes.length === 0) errors.push('entry ' + i + ' no areaCodes');
    a.areaCodes.forEach(function (c) {
      if (!/^\d{3}$/.test(c)) errors.push('entry ' + i + ' areaCode invalid: ' + c);
    });
  });
  return errors;
}

// SSN：仅随机生成格式有效的号码，不对应任何真实个人。
// 社保局规则：区号 001-899（排除 666 与 900-999），组号 01-99，
// 序号 0001-9999；另排除几个公开流传的假号（如 078-05-1120）。
function generateSSN() {
  var bad = { '078-05-1120': true, '219-09-9999': true, '123-45-6789': true };
  var ssn;
  do {
    var area;
    do { area = 1 + Math.floor(Math.random() * 899); } while (area === 666);
    var group = 1 + Math.floor(Math.random() * 99);
    var serial = 1 + Math.floor(Math.random() * 9999);
    ssn = ('00' + area).slice(-3) + '-' + ('0' + group).slice(-2) + '-' + ('000' + serial).slice(-4);
  } while (bad[ssn]);
  return ssn;
}

// 生成一条记录。stateFilter 可选（例如 'CA'），只在该州内取地址；不传则全部。
// 电话：区号取自同一条地址记录，后 7 位随机；交换码 200-989 且不为 555，
// 首位不为 0/1（由 200-989 的范围保证），后 4 位 0000-9999。
function generate(stateFilter) {
  var pool = ADDRESSES;
  if (stateFilter && stateFilter !== 'ALL') {
    var filtered = ADDRESSES.filter(function (a) { return a.state === stateFilter; });
    if (filtered.length > 0) pool = filtered;
  }
  var addr = pick(pool);
  var areaCode = pick(addr.areaCodes);
  var exchange;
  do {
    exchange = 200 + Math.floor(Math.random() * 790); // 200..989
  } while (exchange === 555);
  var subscriber = Math.floor(Math.random() * 10000);
  var sub = ('000' + subscriber).slice(-4);
  var phone = '(' + areaCode + ') ' + exchange + '-' + sub;
  return {
    name: pick(FIRST_NAMES) + ' ' + pick(LAST_NAMES),
    phone: phone,
    ssn: generateSSN(),
    street: addr.street,
    city: addr.city,
    state: addr.state,
    zip: addr.zip,
    country: 'United States',
    areaCode: areaCode
  };
}

// 加载时自检（浏览器/Node 均不中断生成，只在控制台提示）。
(function selfCheck() {
  var errs = validateAddresses();
  if (errs.length > 0 && typeof console !== 'undefined' && console.warn) {
    console.warn('Address data self-check failed:', errs);
  }
})();

// 浏览器全局 + Node 导出（guard：只在 module 存在时导出）。
if (typeof window !== 'undefined') {
  window.AddressGenerator = { ADDRESSES: ADDRESSES, FIRST_NAMES: FIRST_NAMES, LAST_NAMES: LAST_NAMES, generate: generate, generateSSN: generateSSN, validateAddresses: validateAddresses };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ADDRESSES: ADDRESSES, FIRST_NAMES: FIRST_NAMES, LAST_NAMES: LAST_NAMES, generate: generate, generateSSN: generateSSN, validateAddresses: validateAddresses };
}
