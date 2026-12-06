/* Read-only summary of explicit plan marks across every calendar month. */
(function(root){
  function validDate(value){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
    var year=Number(value.slice(0,4)),month=Number(value.slice(5,7)),day=Number(value.slice(8,10));
    var date=new Date(Date.UTC(year,month-1,day));
    return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day;
  }
  function utcDay(value){
    return Date.UTC(Number(value.slice(0,4)),Number(value.slice(5,7))-1,Number(value.slice(8,10)));
  }
  function publicationSchedule(channel,marks,today,isPausedOn){
    if(isPausedOn(channel,today))return {paused:true,next:null,overdue:null};
    var plans=Object.keys(marks||{}).filter(function(day){
      return marks[day]==='plan'&&validDate(day)&&(!channel.start||day>=channel.start)&&!isPausedOn(channel,day);
    }).sort();
    return {paused:false,next:plans.find(function(day){return day>=today;})||null,
      overdue:plans.find(function(day){return day<today;})||null};
  }
  /* Even 6-step urgency scale for upcoming dates (pure read-only math):
     <=2d critical red (pulse), 3d coral red, 4d orange, 5d yellow, 6-7d green, 8+d hyper-green. */
  function urgencyFor(targetDate,today){
    if(!validDate(targetDate)||!validDate(today))return null;
    var days=Math.round((utcDay(targetDate)-utcDay(today))/86400000);
    if(days<0)return {days:days,level:'overdue',badge:Math.abs(days)+' дн.'};
    var badge=days===0?'сегодня':days+' дн.';
    if(days<=2)return {days:days,level:'critical',badge:badge};
    if(days===3)return {days:days,level:'high',badge:badge};
    if(days===4)return {days:days,level:'orange',badge:badge};
    if(days===5)return {days:days,level:'yellow',badge:badge};
    if(days<=7)return {days:days,level:'green',badge:badge};
    return {days:days,level:'hyper',badge:badge};
  }
  publicationSchedule.urgency=urgencyFor;
  if(typeof module!=='undefined'&&module.exports)module.exports=publicationSchedule;
  else root.publicationSchedule=publicationSchedule;
})(typeof globalThis!=='undefined'?globalThis:this);
