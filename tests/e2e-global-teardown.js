module.exports=async function stopIsolatedServer(){try{await fetch('http://127.0.0.1:3100/__test/shutdown');}catch{}}
