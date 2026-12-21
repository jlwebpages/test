
function close_mobile_menu()
{
  document.getElementById("mobile_menu").style.width = "0px";
  document.getElementById("fp_main").style.pointerEvents = "auto";
}


function open_mobile_menu()
{
  document.getElementById("mobile_menu").style.width = "220px";
  document.getElementById("fp_main").style.pointerEvents = "none";
}


function display_last_modified (last_modified_document, display_document)
{
   if (last_modified_document.lastModified == 0)
   {
      display_document.write("Unknown");
      return false;
   }

   Last_Modified = new Date(last_modified_document.lastModified);

   Hour   = Last_Modified.getHours();
   Minute = Last_Modified.getMinutes();
   Month  = Last_Modified.getMonth();

   if (Hour > 12)
   {
      Hour = Hour-12;
      AM_PM = "PM";
   }
   else
   {
      AM_PM = "AM";
   }

   if (Minute < 10) Minute = "0" + Minute;

   switch (Month)
   {
      case 0:
         Month = "Jan";
         break;
      case 1:
         Month = "Feb";
         break;
      case 2:
         Month = "Mar";
         break;
      case 3:
         Month = "Apr";
         break;
      case 4:
         Month = "May";
         break;
      case 5:
         Month = "Jun";
         break;
      case 6:
         Month = "Jul";
         break;
      case 7:
         Month = "Aug";
         break;
      case 8:
         Month = "Sep";
         break;
      case 9:
         Month = "Oct";
         break;
      case 10:
         Month = "Nov";
         break;
      case 11:
         Month = "Dec";
         break;
      default:
         break;
   }

   display_document.write(Month," ",Last_Modified.getDate(),", ",Last_Modified.getFullYear()," at ",Hour,":",Minute," ",AM_PM);

   return true;
}


async function get_nfl_playoff_teams(year,mode)
{
   var fetch_error           = "";
   var fetch_response        = null;
   var nfl_playoff_teams     = null;
   var nfl_playoff_teams_url = new URL("https://site.api.espn.com/apis/v2/sports/football/nfl/standings");
   var suppress_alerts       = true;  //JL


   // Add parameters to nfl_playoff_teams_url

   nfl_playoff_teams_url.searchParams.set("season",year);
   nfl_playoff_teams_url.searchParams.set("no_cache",Date.now());

   // Don't get this year's playoff teams if Week 1 games have not been completed yet because the fetch call might return last year's playoff teams.

   if ( (year == top.fp_year) && (top.current_input_week <= 2) && (top.games_over == false) )
   {
      if (mode == "main")
      {
         // Redisplay main home page without displaying NFL playoff teams.

         top.display_frame("fp_main",0);
      }
      else
      {
         alert(year+" NFL Playoff Teams are not known yet.");

         // Return to main home page.

         history.back();
      }

      return;
   }

   // Display loading indicator while fetch call is working.

   top.display_frame("fp_loading_indicator",0);

   // Get the NFL playoff teams from the internet.

   try
   {
      if (is_older_iPad() == true)
      {
         fetch_response = await fetch(nfl_playoff_teams_url);
      }
      else
      {
         fetch_response = await fetch(nfl_playoff_teams_url,{signal: AbortSignal.timeout(10000)});
      }

      if (fetch_response.ok == true) // Was the fetch successful?
      {
         nfl_playoff_teams = await fetch_response.text();

         if (process_nfl_playoff_teams(nfl_playoff_teams,year) == false)
         {
            if (mode != "main")
            {
               if (year == top.fp_year)
               {
                  alert(year+" NFL Playoff Teams are not known yet.");
               }
               else
               {
                  alert("Unable to retrieve "+year+" NFL Playoff Teams.");
               }

               history.back();
            }
         }
      }
      else // fetch returned an HTTP error (e.g., 404, 500).
      {
         fetch_error = (await fetch_response.text()) || fetch_response.statusText || "Unknown error";

         if (suppress_alerts == false) alert("\"get_nfl_playoff_teams\" failed ("+fetch_response.status+"):\n\n"+fetch_error);

         if (mode != "main")
         {
            alert("Unable to retrieve "+year+" NFL Playoff Teams.");

            history.back();
         }
      }

      // Remove loading indicator.

      top.display_frame("fp_main",0);
   }
   catch(e)
   {
      if ( (fetch_response == null || fetch_response.ok == false) && (suppress_alerts == false) ) alert("\"get_nfl_playoff_teams\" failed");

      if (mode != "main")
      {
         alert("Unable to retrieve "+year+" NFL Playoff Teams.");

         history.back();
      }

      // Remove loading indicator.

      top.display_frame("fp_main",0);
   }

   return;
}


function is_iPad()
{
   if ( (navigator.platform.toLowerCase().indexOf("ipad") != -1) || ((navigator.platform.toLowerCase().indexOf("macintel") != -1) && (navigator.maxTouchPoints > 1)) )
   {
      return true;
   }

   return false;
}


function is_iPhone()
{
   if (navigator.platform.toLowerCase().indexOf("iphone") != -1)
   {
      return true;
   }

   return false;
}


function is_mobile()
{
   if ( (navigator.userAgent.toLowerCase().indexOf("mobile") != -1) && (navigator.platform.toLowerCase().indexOf("ipad") == -1) )
   {
      return true;
   }

   return false;
}


function is_older_iPad()
{
   if ( (navigator.userAgent.toLowerCase().indexOf("mobile") != -1) && (navigator.platform.toLowerCase().indexOf("ipad") != -1) )
   {
      return true;
   }

   return false;
}


function is_portrait()
{
   if (window.innerHeight >= window.innerWidth)
   {
      return true;
   }

   return false;
}


function process_nfl_playoff_teams(nfl_playoff_teams,year)
{
   var AFC_teams               = null;
   var entry                   = null;
   var NFC_teams               = null;
   var number_of_playoff_teams = 0;
   var playoff_team_seeds      = {1997: {AFC: {   "Chiefs": 1,   "Steelers": 2,   "Patriots": 3,    "Broncos": 4,    "Jaguars": 5,   "Dolphins": 6 },
                                         NFC: {    "49ers": 1,    "Packers": 2,     "Giants": 3, "Buccaneers": 4,      "Lions": 5,    "Vikings": 6 }},
                                  1998: {AFC: {  "Broncos": 1,       "Jets": 2,    "Jaguars": 3,   "Dolphins": 4,      "Bills": 5,   "Patriots": 6 },
                                         NFC: {  "Vikings": 1,    "Falcons": 2,    "Cowboys": 3,      "49ers": 4,    "Packers": 5,  "Cardinals": 6 }},
                                  1999: {AFC: {  "Jaguars": 1,      "Colts": 2,   "Seahawks": 3,     "Titans": 4,      "Bills": 5,   "Dolphins": 6 },
                                         NFC: {     "Rams": 1, "Buccaneers": 2,   "Redskins": 3,    "Vikings": 4,    "Cowboys": 5,      "Lions": 6 }},
                                  2000: {AFC: {   "Titans": 1,    "Raiders": 2,   "Dolphins": 3,     "Ravens": 4,    "Broncos": 5,      "Colts": 6 },
                                         NFC: {   "Giants": 1,    "Vikings": 2,     "Saints": 3,     "Eagles": 4, "Buccaneers": 5,       "Rams": 6 }},
                                  2001: {AFC: { "Steelers": 1,   "Patriots": 2,    "Raiders": 3,   "Dolphins": 4,     "Ravens": 5,       "Jets": 6 },
                                         NFC: {     "Rams": 1,      "Bears": 2,     "Eagles": 3,    "Packers": 4,      "49ers": 5, "Buccaneers": 6 }},
                                  2002: {AFC: {  "Raiders": 1,     "Titans": 2,   "Steelers": 3,       "Jets": 4,      "Colts": 5,     "Browns": 6 },
                                         NFC: {   "Eagles": 1, "Buccaneers": 2,    "Packers": 3,      "49ers": 4,     "Giants": 5,    "Falcons": 6 }},
                                  2003: {AFC: { "Patriots": 1,     "Chiefs": 2,      "Colts": 3,     "Ravens": 4,     "Titans": 5,    "Broncos": 6 },
                                         NFC: {   "Eagles": 1,       "Rams": 2,   "Panthers": 3,    "Packers": 4,   "Seahawks": 5,    "Cowboys": 6 }},
                                  2004: {AFC: { "Steelers": 1,   "Patriots": 2,      "Colts": 3,   "Chargers": 4,       "Jets": 5,    "Broncos": 6 },
                                         NFC: {   "Eagles": 1,    "Falcons": 2,    "Packers": 3,   "Seahawks": 4,       "Rams": 5,    "Vikings": 6 }},
                                  2005: {AFC: {    "Colts": 1,    "Broncos": 2,    "Bengals": 3,   "Patriots": 4,    "Jaguars": 5,   "Steelers": 6 },
                                         NFC: { "Seahawks": 1,      "Bears": 2, "Buccaneers": 3,     "Giants": 4,   "Panthers": 5,   "Redskins": 6 }},
                                  2006: {AFC: { "Chargers": 1,     "Ravens": 2,      "Colts": 3,   "Patriots": 4,       "Jets": 5,     "Chiefs": 6 },
                                         NFC: {    "Bears": 1,     "Saints": 2,     "Eagles": 3,   "Seahawks": 4,    "Cowboys": 5,     "Giants": 6 }},
                                  2007: {AFC: { "Patriots": 1,      "Colts": 2,   "Chargers": 3,   "Steelers": 4,    "Jaguars": 5,     "Titans": 6 },
                                         NFC: {  "Cowboys": 1,    "Packers": 2,   "Seahawks": 3, "Buccaneers": 4,     "Giants": 5,   "Redskins": 6 }},
                                  2008: {AFC: {   "Titans": 1,   "Steelers": 2,   "Dolphins": 3,   "Chargers": 4,      "Colts": 5,     "Ravens": 6 },
                                         NFC: {   "Giants": 1,   "Panthers": 2,    "Vikings": 3,  "Cardinals": 4,    "Falcons": 5,     "Eagles": 6 }},
                                  2009: {AFC: {    "Colts": 1,   "Chargers": 2,   "Patriots": 3,    "Bengals": 4,       "Jets": 5,     "Ravens": 6 },
                                         NFC: {   "Saints": 1,    "Vikings": 2,    "Cowboys": 3,  "Cardinals": 4,    "Packers": 5,     "Eagles": 6 }},
                                  2010: {AFC: { "Patriots": 1,   "Steelers": 2,      "Colts": 3,     "Chiefs": 4,     "Ravens": 5,       "Jets": 6 },
                                         NFC: {  "Falcons": 1,      "Bears": 2,     "Eagles": 3,   "Seahawks": 4,     "Saints": 5,    "Packers": 6 }},
                                  2011: {AFC: { "Patriots": 1,     "Ravens": 2,     "Texans": 3,    "Broncos": 4,   "Steelers": 5,    "Bengals": 6 },
                                         NFC: {  "Packers": 1,      "49ers": 2,     "Saints": 3,     "Giants": 4,    "Falcons": 5,      "Lions": 6 }},
                                  2012: {AFC: {  "Broncos": 1,   "Patriots": 2,     "Texans": 3,     "Ravens": 4,      "Colts": 5,    "Bengals": 6 },
                                         NFC: {  "Falcons": 1,      "49ers": 2,    "Packers": 3,   "Redskins": 4,   "Seahawks": 5,    "Vikings": 6 }},
                                  2013: {AFC: {  "Broncos": 1,   "Patriots": 2,    "Bengals": 3,      "Colts": 4,     "Chiefs": 5,   "Chargers": 6 },
                                         NFC: { "Seahawks": 1,   "Panthers": 2,     "Eagles": 3,    "Packers": 4,      "49ers": 5,     "Saints": 6 }}};
   var seed                    = 0;
   var seed_count              = 0;
   var stats_playoff_seed      = null;
   var stats_team_record       = null;
   var suppress_alerts         = true;  //JL
   var team_logo               = "";
   var team_name               = "";
   var team_record             = "";
   var tooltip                 = "";


   // Assign number of playoff teams.

   number_of_playoff_teams = 7;

   if (year <= 2019) number_of_playoff_teams = 6;

   // Convert the nfl_odds string to a JavaScript object.

   try
   {
      nfl_playoff_teams = JSON.parse(nfl_playoff_teams);
   }
   catch(e)
   {
      if (suppress_alerts == false) alert("Error converting nfl_playoff_teams string to a JavaScript object.");

      return false;
   }

   // Populate the src attribute of the webpage HTML img tags based on the AFC and NFC seeds from nfl_playoff_teams.

   if (nfl_playoff_teams == undefined)
   {
      if (suppress_alerts == false) alert("nfl_playoff_teams is undefined.");

      return false;
   }

   if (Array.isArray(nfl_playoff_teams.children) == false)
   {
      if (suppress_alerts == false) alert("nfl_playoff_teams children object is not an array.");

      return false;
   }

   AFC_teams = nfl_playoff_teams.children.find((conference)=>conference.abbreviation === "AFC");

   if ( (AFC_teams == undefined) || (AFC_teams.standings == undefined) || (Array.isArray(AFC_teams.standings.entries) == false) )
   {
      if (suppress_alerts == false) alert("AFC conference data not found.");

      return false;
   }

   seed_count = 0;

   for (entry of AFC_teams.standings.entries)
   {
      team_name = (entry.team && entry.team.shortDisplayName) || "";

      if ( (year >= 1997) && (year <= 2013) )
      {
         // Get the playoff team seed from the local array because the data from the ESPN website is invalid.

         seed = playoff_team_seeds[year]["AFC"][team_name] || 0;
      }
      else
      {
         stats_playoff_seed = entry.stats ? entry.stats.find((stats) => stats.name === "playoffSeed") : null;
         seed               = (stats_playoff_seed && stats_playoff_seed.value) || 0;
      }

      if ( (seed >= 1) && (seed <= number_of_playoff_teams) )
      {
         seed_count++;

         tooltip = (entry.team && entry.team.displayName) || "";

         if (validate_team_name(team_name) == false)
         {
            if (suppress_alerts == false) alert("Error validating AFC team name.");

            return false;
         }

         team_logo = team_name + ".png"

         if (team_name == "Jets")
         {
            // Randomly pick 1 of 2 Jets logos.

            if (Math.floor(Math.random()*2)+1 == 2) team_logo = team_name + "2.png"
         }

         stats_team_record = entry.stats ? entry.stats.find((stats) => stats.name === "overall") : null;
         team_record       = (stats_team_record && stats_team_record.summary) || "";

         // Assign Steelers team record for 1997 because the data from the ESPN website is invalid.

         if ( (year == 1997) && (team_name == "Steelers") ) team_record = "11-5";

         document.getElementById("AFC_"+(seed)).innerHTML = "<img src=\"team_logos/"+team_logo+"\" title=\""+tooltip+"\"><p style=\"margin-top: -3px; margin-bottom: 0px\">"+team_record+"</p>";
      }
   };

   if (seed_count < number_of_playoff_teams)
   {
      if (suppress_alerts == false) alert("Not all AFC playoff teams found.");

      return false;
   }

   NFC_teams = nfl_playoff_teams.children.find((conference)=>conference.abbreviation === "NFC");

   if ( (NFC_teams == undefined) || (NFC_teams.standings == undefined) || (Array.isArray(NFC_teams.standings.entries) == false) )
   {
      if (suppress_alerts == false) alert("NFC conference data not found.");

      return false;
   }

   seed_count = 0;

   for (entry of NFC_teams.standings.entries)
   {
      team_name = (entry.team && entry.team.shortDisplayName) || "";

      if ( (year >= 1997) && (year <= 2013) )
      {
         // Get the playoff team seed from the local array because the data on the ESPN website is invalid.

         seed = playoff_team_seeds[year]["NFC"][team_name] || 0;
      }
      else
      {
         stats_playoff_seed = entry.stats ? entry.stats.find((stats) => stats.name === "playoffSeed") : null;
         seed               = (stats_playoff_seed && stats_playoff_seed.value) || 0;
      }

      if ( (seed >= 1) && (seed <= number_of_playoff_teams) )
      {
         seed_count++;

         tooltip = (entry.team && entry.team.displayName) || "";

         if (tooltip.toLowerCase().includes("washington") == true)
         {
            if (year <= 2019)
            {
               team_name = "Redskins";
               tooltip   = "Washington Redskins";
            }

            if ( (year == 2020) || (year == 2021) )
            {
               team_name = "Football Team";
               tooltip   = "Washington Football Team";
            }
         }

         if (validate_team_name(team_name) == false)
         {
            if (suppress_alerts == false) alert("Error validating NFC team name.");

            return false;
         }
 
         team_logo = team_name + ".png"

         if ( (team_name == "Giants") || (team_name == "Rams") )
         {
            // Randomly pick 1 of 2 Giants or 1 of 2 Rams logos.

            if (Math.floor(Math.random()*2)+1 == 2) team_logo = team_name + "2.png"
         }

         stats_team_record = entry.stats ? entry.stats.find((stats) => stats.name === "overall") : null;
         team_record       = (stats_team_record && stats_team_record.summary) || "";

         document.getElementById("NFC_"+(seed)).innerHTML = "<img src=\"team_logos/"+team_logo+"\" title=\""+tooltip+"\"><p style=\"margin-top: -3px; margin-bottom: 0px\">"+team_record+"</p>";
      };
   };

   if (seed_count < number_of_playoff_teams)
   {
      if (suppress_alerts == false) alert("Not all NFC playoff teams found.");

      return false;
   }

   // Make AFC Playoff Teams and NFC Playoff Teams visible.

   document.getElementById("afc_playoff_teams").style.visibility="visible";
   document.getElementById("nfc_playoff_teams").style.visibility="visible";

   return true;
}


function validate_team_name(team_name)
{
   var team_names = ["49ers","Bears","Bengals","Bills","Broncos","Browns","Buccaneers","Cardinals","Chargers",
                     "Chiefs","Colts","Commanders","Cowboys","Dolphins","Eagles","Falcons","Football Team",
                     "Giants","Jaguars","Jets","Lions","Packers","Panthers","Patriots","Raiders","Rams",
                     "Ravens","Redskins","Saints","Seahawks","Steelers","Texans","Titans","Vikings"];


   for (var i = 0; i < team_names.length; i++)
   {
      if (team_name == team_names[i]) return true;
   }

   return false;
}
