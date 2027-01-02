'use strict'

const React = require('react')
const { CONSENT_STORAGE_KEY } = require('./src/helpers/gtag')
const { renderBody } = require('./src/helpers/render-body')
const { withPageDates } = require('./src/components/elements/Meta/page-dates')

const isDevelopment = (process.env.NODE_ENV || 'development') === 'development'

const GA_TRACKING_ID = 'G-4MN95ELTLZ'
const GOOGLE_ADS_ID = 'AW-995309533'

exports.wrapRootElement = withPageDates

exports.replaceRenderer = async ({ bodyComponent, replaceBodyHTMLString }) =>
  replaceBodyHTMLString(await renderBody(bodyComponent))

exports.onRenderBody = ({ setHeadComponents }) => {
  if (!isDevelopment) {
    setHeadComponents([
      <script
        key='gtag-script'
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
      />,
      <script
        key='gtag-init'
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
var consent='granted';try{if(localStorage.getItem('${CONSENT_STORAGE_KEY}')==='denied')consent='denied'}catch(e){}
gtag('consent','default',{ad_storage:consent,ad_user_data:consent,ad_personalization:consent,analytics_storage:consent});
gtag('set','ads_data_redaction',consent==='denied');
gtag('js',new Date());
gtag('config','${GA_TRACKING_ID}');
gtag('config','${GOOGLE_ADS_ID}');`
        }}
      />
    ])
  }
}
