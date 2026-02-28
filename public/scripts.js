// scripts.js

// Funcție pentru a actualiza imaginea în funcție de numărul de rute active
function updateImageBasedOnRoutes(activeRoutesCount) {
  const logoutImage = document.getElementById("logoutImage");

  if (activeRoutesCount === 0) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_0.gif?v=1730573644914";
  } else if (activeRoutesCount < 2) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_1.gif?v=1730573831460";
  } else if (activeRoutesCount < 3) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_2.gif?v=1730574030001";
  } else if (activeRoutesCount < 4) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_3.gif?v=1730574049082";
  } else if (activeRoutesCount < 5) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_4.gif?v=1730574065683";
  } else if (activeRoutesCount < 6) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_5.gif?v=1730574084972";
  } else if (activeRoutesCount < 7) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_6.gif?v=1730574100780";
  } else if (activeRoutesCount < 8) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_7.gif?v=1730574123473";
  } else if (activeRoutesCount < 9) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_8.gif?v=1730574138578";
  } else if (activeRoutesCount < 10) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_9.gif?v=1730574154245";
  } else if (activeRoutesCount < 11) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_10.gif?v=1730574171712";
  } else if (activeRoutesCount < 12) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_11.gif?v=1730574190044";
  } else if (activeRoutesCount < 13) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_12.gif?v=1730574203730";
  } else if (activeRoutesCount < 14) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_13.gif?v=1730574227866";
  } else if (activeRoutesCount < 15) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_14.gif?v=1730574242417";
  } else if (activeRoutesCount < 16) {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_15.gif?v=1730574415448";
  } else {
    logoutImage.src = "https://cdn.glitch.global/59040f8f-2030-41d7-9001-7b81b2a8afc6/vaka_ruta_0.gif?v=1730573644914";
  }
}

