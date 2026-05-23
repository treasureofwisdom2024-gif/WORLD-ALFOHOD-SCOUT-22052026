import"./rolldown-runtime-BYbx6iT9.js";var e=!1;function t(e){return{url:()=>``}}async function n(t,n){if(!e)return[];let r=new URL(`/api/sanity/query`,window.location.origin);r.searchParams.set(`query`,t),n&&Object.entries(n).forEach(([e,t])=>{r.searchParams.set(`$${e}`,JSON.stringify(t))});let i=await fetch(r.toString());if(!i.ok){let e=await i.json().catch(()=>({}));throw Error(e?.error||`Sanity query failed: ${i.status}`)}return i.json()}async function r(){return n(`*[_type == "leadership"] { name, rank, image, bio }`)}async function i(){return n(`*[_type == "news"] | order(eventDate desc) {
    _id, title, "slug": slug.current, eventDate, location, content,
    mainImage, gallery, category, excerpt, tags, featured, views, likes, author
  }`)}async function a(e){return n(`*[_type == "news" && slug.current == $slug][0] {
      _id, title, "slug": slug.current, eventDate, location, content,
      mainImage, gallery, category, excerpt, tags, featured, views, likes, author
    }`,{slug:e})}async function o(){return n(`*[_type == "academyCourse"] {
    _id, title, "slug": slug.current, description, instructor, duration,
    lessons, level, rating, reviewCount, price, oldPrice, image, category, featured, enrollmentCount
  }`)}async function s(){return n(`*[_type == "product"] {
    _id, name, "slug": slug.current, description, price, priceFrom, currency,
    category, tag, image, gallery, colors, sizes, inStock, rating, reviewCount, collections
  }`)}export{s as a,a as i,r as n,t as o,i as r,o as t};