const token = "f4eccc44c4419a4e4836ee925ffd94300330212b5f40bd398d42a4c6f9d3ca35a136b98b252a4b3e41ba2080d57abd874873543eacc76f2858d3ab2712c115389aec6b9d67f063671cbe548d3798429e7243bb8f579cd71992e2fce6166698aff2fa5a7e9f6baf73b5636de7535e4595e0141440d274a6bbda7eaf63eec49b30";

async function runQuery() {
    try {
        const query = `
        query {
            deviceTypes {
                documentId
                type
                state
                action_link
                image { url name }
                icon { url name }
                thumbnail { url name }
            }
        }`;
        
        const response = await fetch('https://serwise-strapi.onrender.com/graphql', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ query })
        });
        
        const data = await response.json();
        const fs = require('fs');
        fs.writeFileSync('graphql_response.json', JSON.stringify(data, null, 2));
        console.log("Success! Saved to graphql_response.json");
    } catch (e) {
        console.error("Error:", e);
    }
}

runQuery();
