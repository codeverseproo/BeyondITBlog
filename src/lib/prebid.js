export const adUnits = [
    {
        code: 'div-gpt-ad-123456789-0', // Replace with your GPT slot ID
        mediaTypes: {
            banner: {
                sizes: [[300, 250], [300, 600]], // Replace with your ad sizes
            },
        },
        bids: [
            {
                bidder: 'appnexus', // Replace with your bidder
                params: {
                    placementId: '13144370', // Replace with your placement ID
                },
            },
            // Add more bidders here
        ],
    },
];

export const PREBID_TIMEOUT = 1000;

export const initPrebid = () => {
    if (typeof window !== 'undefined') {
        window.pbjs = window.pbjs || {};
        window.pbjs.que = window.pbjs.que || [];

        window.pbjs.que.push(() => {
            window.pbjs.addAdUnits(adUnits);
            window.pbjs.setConfig({
                priceGranularity: 'medium',
                userSync: {
                    filterSettings: {
                        iframe: {
                            bidders: '*',
                            filter: 'include'
                        }
                    }
                }
            });

            // Request bids
            window.pbjs.requestBids({
                bidsBackHandler: initAdserver,
                timeout: PREBID_TIMEOUT,
            });
        });
    }
};

function initAdserver() {
    if (window.pbjs.initAdserverSet) return;
    window.pbjs.initAdserverSet = true;
    window.googletag.cmd.push(() => {
        window.pbjs.setTargetingForGPTAsync();
        window.googletag.pubads().refresh();
    });
}
