<template>
  <InfoSupportLayout>
    <template #header>
      <h1>Privacy & Cookie Policy</h1>
    </template>
    <template #main-content>
      <div class="privacy-policy-content">
        <section>
          <h3 class="margin-block-300">Introduction</h3>
          <p>
            This Policy covers the processing activities of the Safe Share services, software, websites (including
            browser extensions), applications, and advertisements (together: "Services"). The Services allow you to
            create, share, collect, capture and/or visualize your ideas, texts, graphics, videos, audio, data,
            information, files, decks or other content (together: "User Content"). The Services may be provided to you
            online, in the form of a mobile and/or desktop application(s) and/or may be integrated in a third party
            service. By using any of the Services you agree to have read and understood our Privacy Policy as
            below.&nbsp;
          </p>
          <p>Safe Share LLP (a company vested in Ukraine) is the data controller of your personal information.&nbsp;</p>
          <p>
            If you have any questions, or complaints, or if you want to exercise your privacy rights: please contact
            <a href="mailto:safeshare4@gmail.com" target="_blank" rel="noopener noreferrer">
              <u>safeshare4@gmail.com</u> </a
            >.
          </p>
        </section>
        <Accordion multiple>
          <AccordionPanel value="0">
            <AccordionHeader>Why and how are cookies used</AccordionHeader>
            <AccordionContent>
              <p>
                We place cookies with the intention of making Safe Share even better. We work hard to make our Services
                safe, beautiful and unobtrusive. Feel free to block cookies, but this may affect how well our Services
                work.
              </p>
              <p>
                We place several cookies (or similar technologies, like pixels or web beacons) on your device for the
                purpose of facilitating your use of the Service and to find out how the Service may be improved.
                Standard cookies are used for storing authenticated user session and to not force user relogin each time
                he closes tab with the site
              </p>
              <p>
                Cookies are small text files that are stored on your computer by your browser when you visit a website.
                Examples of cookie purposes are: your language preferences, logging into an account, remembering login
                details, serving you personalised advertisements and acceptance of the Terms of Service and Privacy
                &amp; Cookie Statement. Our website can place these cookies for the following purposes:
              </p>
              <ol>
                <li>
                  <p>
                    <b>Functional cookies </b>are used to provide functionalities when using our Service, such as the
                    possibility to set preferences or to remember your previous settings.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Analytical cookies </b>are used to optimise our Service. For example to optimise the usability of
                    our website by AB-testing a new feature, to make the website more user-friendly and to analyse how
                    you use our Service. We also use analytical cookies to stop bots and malicious behaviour like spam.
                    When we use analytical cookies, this could include third party cookies, as found in the cookie list.
                    These third party analytical cookies process personal information, which is detailed in the cookie
                    list too.
                  </p>
                </li>
              </ol>
            </AccordionContent>
          </AccordionPanel>
          <AccordionPanel value="1">
            <AccordionHeader>How we protect your personal information</AccordionHeader>
            <AccordionContent>
              <p>
                Safe Share takes technical and organisational measures to protect your personal information against loss
                or other forms of unlawful processing. We take these measures against industry standards and
                certifications, such as ISO 27001.&nbsp;
              </p>
              <p>
                We have policies and measures in place to pseudonymise, encrypt, and anonymise personal information.
                Moreover, we have safeguards in place to make personal information only accessible by those who need
                access to do their job and that they are properly authorised. We monitor activity on our servers and on
                company devices, such as laptops, to ensure the security and safety of personal information.
              </p>
              <p>
                Safe Share staff is required to conduct themselves in a manner consistent with the company's guidelines
                regarding confidentiality, ethics, and appropriate usage of personal information. Staff is required to
                sign a confidentiality agreement and undergoes periodic security training.&nbsp;
              </p>
            </AccordionContent>
          </AccordionPanel>
          <AccordionPanel value="2">
            <AccordionHeader>How long we keep your personal information</AccordionHeader>
            <AccordionContent>
              <p>
                The retention period for your personal information depends on which Service you use and it depends on
                which category of personal information we're talking about. Always check out the website(s) or app(s) of
                the Service(s) for the specific information on retention periods.
              </p>
              <p><u>Personal Information</u></p>
              <p>
                Safe Share retains your personal information as long as its necessary to provide our Services to you
                (e.g. upholding your user account), to conduct our business activities and fulfill our legitimate
                interests, such as providing safe and secure services, to fix bugs and to reach out to you, to comply
                with applicable laws (e.g. retaining financial information for 7 years for tax purposes; or retaining
                personal information after receiving government data preservation orders), to review, challenge, or
                comply with legal requests, and to resolve (legal) disputes.&nbsp;
              </p>
              <p><u>User Content on File Transfer</u></p>
              <p>
                When using Safe Share File Sharing your Content will not be deleted ever from our servers, unless you
                manually delete it from the your storage. Although we reserve a right after the period of 1 year of
                using our services, to permanently and inevitably deleted your Content from our servers any time we
                wish.&nbsp;
              </p>
              <p><u>User Content on Services other than File Transfer</u></p>
              <p>
                The Content you create, use, store or share on our Services, other than our File Sharing Service, is, in
                principle, retained until you stop interacting with our Service(s), when you delete your Content from
                the Service(s), when you delete the Service(s) from your device(s) or when you delete your account.
                Always check out the website(s) or app(s) of the Service(s) you use for specific information.
              </p>
            </AccordionContent>
          </AccordionPanel>
        </Accordion>
      </div>
    </template>
  </InfoSupportLayout>
</template>

<script setup>
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from 'primevue'
import InfoSupportLayout from './InfoSupportLayout.vue'
</script>

<style scoped lang="css">
.privacy-policy-content {
  & * {
    color: var(--ss-primary-700);
  }

  & p {
    margin-bottom: var(--ss-size-300);
  }

  & a[href^='mailto'] {
    color: var(--ss-primary-600);
    transition: color 0.5s ease-out;

    &:hover,
    &:focus,
    &:focus-visible {
      color: var(--ss-primary-400);
    }
  }

  & ol {
    padding-left: var(--ss-size-300);
  }
}
</style>
